'use server'

import { randomBytes } from 'crypto'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { sendReviewRequestEmail, sendInvoiceEmail } from '@/lib/email'
import { decrypt } from '@/lib/crypto'
import { APP_URL } from '@/lib/app-url'
import { FREE_INVOICE_LIMIT, FREE_CASE_STUDY_LIMIT, isLimited } from '@/lib/billing'

export async function sendInvoice(
  invoiceId: string
): Promise<{ token: string; emailError?: string } | { error: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const token = randomBytes(32).toString('hex')

  // Status/token columns aren't writable by the session client (migration 011),
  // so this goes through the service role — scoped to the caller's own draft.
  const { data, error } = await supabaseAdmin
    .from('invoices')
    .update({
      status: 'sent',
      invoice_token: token,
      sent_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      token_expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
    })
    .eq('id', invoiceId)
    .eq('user_id', user.id)
    .eq('status', 'draft')
    .select('invoice_token, client_id, invoice_number, subject, total_amount, due_date, currency')
    .single()

  if (error || !data) return { error: error?.message ?? 'Failed to send invoice' }

  // Email the client
  const [{ data: client }, { data: freelancer }, { data: items }] = await Promise.all([
    supabaseAdmin.from('clients').select('name, email').eq('id', data.client_id).single(),
    supabase.from('users').select('full_name').eq('id', user.id).single(),
    supabase.from('invoice_items').select('description, quantity, unit_price, amount').eq('invoice_id', invoiceId),
  ])

  let emailError: string | undefined

  if (client?.email) {
    const clientEmail = decrypt(client.email)
    const clientName = decrypt(client.name)
    const symbol = data.currency === 'INR' ? '₹' : '$'
    try {
      await sendInvoiceEmail({
        to: clientEmail,
        clientName,
        freelancerName: freelancer?.full_name ?? 'Your service provider',
        invoiceNumber: data.invoice_number,
        subject: data.subject ?? null,
        totalAmount: `${symbol}${Number(data.total_amount).toFixed(2)}`,
        dueDate: data.due_date ?? null,
        invoiceUrl: `${APP_URL}/invoice/${data.invoice_token}`,
        items: items ?? [],
        currencySymbol: symbol,
      })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err)
      console.error('Invoice email failed:', msg)
      emailError = `Email not delivered: ${msg}`
    }
  } else {
    emailError = 'No client email on file — copy the link below to share manually.'
  }

  revalidatePath(`/invoices/${invoiceId}`)
  return { token: data.invoice_token as string, emailError }
}

export async function createInvoice(data: {
  clientId: string
  invoiceNumber: string
  subject?: string
  issueDate: string
  dueDate?: string
  currency?: string
  notes?: string
  termsAndConditions?: string
  additionalInfo?: string
  contactDetails?: string
  items: { description: string; quantity: number; unitPrice: number }[]
}): Promise<{ id: string } | { error: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { data: profile } = await supabase.from('users').select('plan').eq('id', user.id).single()
  if (isLimited(profile?.plan)) {
    const { count } = await supabase
      .from('invoices')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
    if ((count ?? 0) >= FREE_INVOICE_LIMIT)
      return { error: `Free plan is limited to ${FREE_INVOICE_LIMIT} invoices. Upgrade to Pro for unlimited.` }
  }

  const { data: client } = await supabase
    .from('clients')
    .select('id')
    .eq('id', data.clientId)
    .eq('user_id', user.id)
    .single()
  if (!client) return { error: 'Invalid client' }

  const totalAmount = data.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)

  // Direct inserts are blocked for the session client (migration 011) so the
  // free-plan limit above can't be bypassed with a hand-written API call.
  const { data: invoice, error: invoiceError } = await supabaseAdmin
    .from('invoices')
    .insert({
      user_id: user.id,
      client_id: data.clientId,
      invoice_number: data.invoiceNumber,
      subject: data.subject || null,
      issue_date: data.issueDate,
      due_date: data.dueDate || null,
      currency: data.currency || 'USD',
      notes: data.notes || null,
      terms_and_conditions: data.termsAndConditions || null,
      additional_info: data.additionalInfo || null,
      contact_details: data.contactDetails || null,
      total_amount: totalAmount,
      status: 'draft',
    })
    .select('id')
    .single()

  if (invoiceError || !invoice) return { error: invoiceError?.message ?? 'Failed to create invoice' }

  if (data.items.length > 0) {
    const { error: itemsError } = await supabase.from('invoice_items').insert(
      data.items.map((item) => ({
        invoice_id: invoice.id,
        description: item.description,
        quantity: item.quantity,
        unit_price: item.unitPrice,
        amount: item.quantity * item.unitPrice,
      }))
    )
    if (itemsError) return { error: itemsError.message }
  }

  revalidatePath('/invoices')
  return { id: invoice.id }
}

export async function updateInvoice(
  invoiceId: string,
  data: {
    clientId: string
    invoiceNumber: string
    subject?: string
    issueDate: string
    dueDate?: string
    currency?: string
    notes?: string
    termsAndConditions?: string
    additionalInfo?: string
    contactDetails?: string
    items: { description: string; quantity: number; unitPrice: number }[]
  }
): Promise<{ id: string } | { error: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { data: existing } = await supabase
    .from('invoices')
    .select('id, status')
    .eq('id', invoiceId)
    .eq('user_id', user.id)
    .single()

  if (!existing) return { error: 'Invoice not found' }
  if (existing.status !== 'draft') return { error: 'Only draft invoices can be edited' }

  const { data: client } = await supabase
    .from('clients')
    .select('id')
    .eq('id', data.clientId)
    .eq('user_id', user.id)
    .single()
  if (!client) return { error: 'Invalid client' }

  const totalAmount = data.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)

  const { error: invoiceError } = await supabase
    .from('invoices')
    .update({
      client_id: data.clientId,
      invoice_number: data.invoiceNumber,
      subject: data.subject || null,
      issue_date: data.issueDate,
      due_date: data.dueDate || null,
      currency: data.currency || 'USD',
      notes: data.notes || null,
      terms_and_conditions: data.termsAndConditions || null,
      additional_info: data.additionalInfo || null,
      contact_details: data.contactDetails || null,
      total_amount: totalAmount,
      updated_at: new Date().toISOString(),
    })
    .eq('id', invoiceId)
    .eq('user_id', user.id)

  if (invoiceError) return { error: invoiceError.message }

  // Replace all items
  await supabase.from('invoice_items').delete().eq('invoice_id', invoiceId)

  if (data.items.length > 0) {
    const { error: itemsError } = await supabase.from('invoice_items').insert(
      data.items.map((item) => ({
        invoice_id: invoiceId,
        description: item.description,
        quantity: item.quantity,
        unit_price: item.unitPrice,
        amount: item.quantity * item.unitPrice,
      }))
    )
    if (itemsError) return { error: itemsError.message }
  }

  revalidatePath(`/invoices/${invoiceId}`)
  revalidatePath('/invoices')
  return { id: invoiceId }
}

export async function createCaseStudy(data: {
  invoiceId: string
  projectType: string
  whatDelivered: string
  budgetRange: string
  duration: string
  isVisible: boolean
}): Promise<{ id: string } | { error: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { data: profile } = await supabase.from('users').select('plan').eq('id', user.id).single()
  if (isLimited(profile?.plan)) {
    const { count } = await supabase
      .from('case_studies')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
    if ((count ?? 0) >= FREE_CASE_STUDY_LIMIT)
      return { error: `Free plan is limited to ${FREE_CASE_STUDY_LIMIT} case studies. Upgrade to Pro for unlimited.` }
  }

  const { data: invoice } = await supabase
    .from('invoices')
    .select('id')
    .eq('id', data.invoiceId)
    .eq('user_id', user.id)
    .eq('status', 'review_received')
    .maybeSingle()
  if (!invoice) return { error: 'Invoice not found or no review received yet' }

  const { data: review } = await supabase
    .from('reviews')
    .select('id')
    .eq('invoice_id', data.invoiceId)
    .not('submitted_at', 'is', null)
    .order('submitted_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (!review) return { error: 'No review found for this invoice' }

  const { data: existing } = await supabase
    .from('case_studies')
    .select('id')
    .eq('invoice_id', data.invoiceId)
    .maybeSingle()
  if (existing) return { error: 'A case study already exists for this invoice' }

  // Inserted via the service role: direct inserts are blocked for the session
  // client (migration 011), and the invoice + review were verified above.
  const { data: caseStudy, error } = await supabaseAdmin
    .from('case_studies')
    .insert({
      invoice_id: data.invoiceId,
      review_id: review.id,
      user_id: user.id,
      project_type: data.projectType,
      freelancer_description: data.whatDelivered,
      budget_range: data.budgetRange,
      duration: data.duration,
      is_visible: data.isVisible,
    })
    .select('id')
    .single()

  if (error || !caseStudy) return { error: error?.message ?? 'Failed to create case study' }

  revalidatePath(`/invoices/${data.invoiceId}`)
  revalidatePath('/dashboard')

  const { data: userProfile } = await supabase
    .from('users')
    .select('username')
    .eq('id', user.id)
    .single()
  if (userProfile?.username) revalidatePath(`/${userProfile.username}`)

  redirect(`/invoices/${data.invoiceId}`)
}

export async function toggleCaseStudyVisibility(
  caseStudyId: string,
  isVisible: boolean
): Promise<{ error?: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('case_studies')
    .update({ is_visible: isVisible })
    .eq('id', caseStudyId)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/dashboard')

  const { data: userProfile } = await supabase
    .from('users')
    .select('username')
    .eq('id', user.id)
    .single()
  if (userProfile?.username) revalidatePath(`/${userProfile.username}`)

  return {}
}

export async function resendReviewRequest(
  invoiceId: string
): Promise<{ success: true } | { error: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // Verify the invoice belongs to this user and is in review_requested status
  const { data: invoice } = await supabase
    .from('invoices')
    .select('id, client_id, invoice_number, subject')
    .eq('id', invoiceId)
    .eq('user_id', user.id)
    .eq('status', 'review_requested')
    .single()

  if (!invoice) return { error: 'Invoice not found or not in review_requested status' }

  // Get the review token
  const { data: review } = await supabaseAdmin
    .from('reviews')
    .select('token, token_used')
    .eq('invoice_id', invoiceId)
    .single()

  if (!review) return { error: 'No review record found for this invoice' }
  if (review.token_used) return { error: 'Review has already been submitted' }

  const [{ data: client }, { data: freelancer }] = await Promise.all([
    supabaseAdmin.from('clients').select('name, email').eq('id', invoice.client_id).single(),
    supabaseAdmin.from('users').select('full_name').eq('id', user.id).single(),
  ])

  if (!client?.email) return { error: 'Client email not found' }

  try {
    await sendReviewRequestEmail({
      to: decrypt(client.email),
      clientName: decrypt(client.name),
      freelancerName: freelancer?.full_name ?? 'Your service provider',
      reviewToken: review.token,
      appUrl: APP_URL,
      invoiceSubject: invoice.subject ?? null,
    })
  } catch (err) {
    console.error('Resend review request email failed:', err)
    return { error: 'Failed to send email' }
  }

  return { success: true }
}

export async function resendInvoiceEmail(
  invoiceId: string
): Promise<{ success: true } | { error: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { data: invoice } = await supabase
    .from('invoices')
    .select('id, client_id, invoice_number, subject, invoice_token, total_amount, due_date, currency')
    .eq('id', invoiceId)
    .eq('user_id', user.id)
    .in('status', ['sent', 'viewed'])
    .single()

  if (!invoice) return { error: 'Invoice not found or not yet sent' }
  if (!invoice.invoice_token) return { error: 'Invoice has no share link yet' }

  const [{ data: client }, { data: freelancer }, { data: items }] = await Promise.all([
    supabaseAdmin.from('clients').select('name, email').eq('id', invoice.client_id).single(),
    supabase.from('users').select('full_name').eq('id', user.id).single(),
    supabase.from('invoice_items').select('description, quantity, unit_price, amount').eq('invoice_id', invoiceId),
  ])

  if (!client?.email) return { error: 'Client email not found' }

  const symbol = invoice.currency === 'INR' ? '₹' : '$'

  try {
    await sendInvoiceEmail({
      to: decrypt(client.email),
      clientName: decrypt(client.name),
      freelancerName: freelancer?.full_name ?? 'Your service provider',
      invoiceNumber: invoice.invoice_number,
      subject: invoice.subject ?? null,
      totalAmount: `${symbol}${Number(invoice.total_amount).toFixed(2)}`,
      dueDate: invoice.due_date ?? null,
      invoiceUrl: `${APP_URL}/invoice/${invoice.invoice_token}`,
      items: items ?? [],
      currencySymbol: symbol,
    })
  } catch (err) {
    console.error('Resend invoice email failed:', err)
    return { error: 'Failed to send email' }
  }

  return { success: true }
}

export async function updateProfile(data: {
  fullName: string
  title: string
  bio: string
}): Promise<{ success: true } | { error: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('users')
    .update({
      full_name: data.fullName.trim() || null,
      title: data.title.trim() || null,
      bio: data.bio.trim() || null,
    })
    .eq('id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/profile')
  revalidatePath('/dashboard')

  const { data: userProfile } = await supabase
    .from('users')
    .select('username')
    .eq('id', user.id)
    .single()
  if (userProfile?.username) revalidatePath(`/${userProfile.username}`)

  return { success: true }
}
