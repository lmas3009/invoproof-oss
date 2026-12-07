import { NextRequest } from 'next/server'
import { revalidatePath } from 'next/cache'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { sendReviewRequestEmail, sendPaymentConfirmedEmail } from '@/lib/email'
import { decrypt } from '@/lib/crypto'
import { APP_URL } from '@/lib/app-url'

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params

  if (!/^[0-9a-f]{64}$/.test(token)) {
    return Response.json({ error: 'Invalid token' }, { status: 400 })
  }

  const { data: invoice, error: invoiceError } = await supabaseAdmin
    .from('invoices')
    .select('id, user_id, client_id, status, total_amount, invoice_number, subject, token_expires_at')
    .eq('invoice_token', token)
    .single()

  if (invoiceError || !invoice) {
    return Response.json({ error: 'Invoice not found' }, { status: 404 })
  }

  if (invoice.token_expires_at && new Date() > new Date(invoice.token_expires_at)) {
    return Response.json({ error: 'Invoice link has expired' }, { status: 410 })
  }

  if (!['sent', 'viewed', 'under_review'].includes(invoice.status)) {
    return Response.json({ error: 'Already confirmed' }, { status: 409 })
  }

  const now = new Date().toISOString()

  // Conditional update: only one of two concurrent confirm requests can move
  // the invoice out of a payable status. The loser gets 0 rows back and stops
  // here, instead of creating a second review record and sending duplicate emails.
  const { data: claimed, error: claimError } = await supabaseAdmin
    .from('invoices')
    .update({ status: 'paid', paid_at: now, updated_at: now })
    .eq('id', invoice.id)
    .in('status', ['sent', 'viewed', 'under_review'])
    .select('id')

  if (claimError) {
    console.error('Failed to mark invoice paid:', claimError)
    return Response.json({ error: 'Failed to confirm payment' }, { status: 500 })
  }
  if (!claimed || claimed.length === 0) {
    return Response.json({ error: 'Already confirmed' }, { status: 409 })
  }

  const { data: review, error: reviewError } = await supabaseAdmin
    .from('reviews')
    .insert({ invoice_id: invoice.id, client_id: invoice.client_id })
    .select('token')
    .single()

  if (reviewError || !review) {
    return Response.json({ error: 'Failed to create review record' }, { status: 500 })
  }

  const [{ data: client }, { data: freelancer }] = await Promise.all([
    supabaseAdmin.from('clients').select('name, email').eq('id', invoice.client_id).single(),
    supabaseAdmin.from('users').select('full_name, email').eq('id', invoice.user_id).single(),
  ])

  if (!client || !freelancer) {
    return Response.json({ error: 'Missing client or freelancer data' }, { status: 500 })
  }

  const clientName = decrypt(client.name)
  const clientEmail = decrypt(client.email)

  try {
    await Promise.all([
      sendReviewRequestEmail({
        to: clientEmail,
        clientName,
        freelancerName: freelancer.full_name,
        reviewToken: review.token,
        appUrl: APP_URL,
        invoiceSubject: invoice.subject ?? null,
      }),
      sendPaymentConfirmedEmail({
        to: freelancer.email,
        freelancerName: freelancer.full_name,
        clientName,
        invoiceNumber: invoice.invoice_number,
        invoiceSubject: invoice.subject ?? null,
      }),
    ])
  } catch (err) {
    console.error('Email send failed:', err)
  }

  await supabaseAdmin
    .from('invoices')
    .update({
      status: 'review_requested',
      review_requested_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', invoice.id)
    .eq('status', 'paid')

  revalidatePath('/dashboard')
  revalidatePath('/invoices')
  revalidatePath(`/invoices/${invoice.id}`)

  return Response.json({ success: true })
}
