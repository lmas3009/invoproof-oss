import { NextRequest } from 'next/server'
import { revalidatePath } from 'next/cache'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { sendReviewReceivedEmail } from '@/lib/email'
import { decrypt } from '@/lib/crypto'
import { APP_URL } from '@/lib/app-url'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params

  if (!/^[0-9a-f]{64}$/.test(token)) {
    return Response.json({ error: 'Invalid token' }, { status: 400 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request body' }, { status: 400 })
  }
  const { rating, whatDelivered, whatItWasLike } = (body ?? {}) as Record<string, unknown>

  if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return Response.json({ error: 'Invalid rating' }, { status: 400 })
  }
  if (typeof whatDelivered !== 'string' || typeof whatItWasLike !== 'string') {
    return Response.json({ error: 'All fields are required' }, { status: 400 })
  }
  if (!whatDelivered.trim() || !whatItWasLike.trim()) {
    return Response.json({ error: 'All fields are required' }, { status: 400 })
  }
  if (whatDelivered.length > 2000) {
    return Response.json({ error: 'What was delivered is too long (max 2000 chars)' }, { status: 400 })
  }
  if (whatItWasLike.length > 2000) {
    return Response.json({ error: 'Review text is too long (max 2000 chars)' }, { status: 400 })
  }

  const { data: review } = await supabaseAdmin
    .from('reviews')
    .select('id, token_used, token_expires_at, invoice_id, client_id')
    .eq('token', token)
    .single()

  if (!review) {
    return Response.json({ error: 'Review link not found' }, { status: 404 })
  }
  if (review.token_used) {
    return Response.json({ error: 'This review link has already been used' }, { status: 409 })
  }
  if (new Date() > new Date(review.token_expires_at)) {
    return Response.json({ error: 'This review link has expired' }, { status: 410 })
  }

  const now = new Date().toISOString()

  // Conditional on token_used = false so two concurrent submissions can't
  // both succeed (the second would overwrite the first and re-send emails).
  const { data: claimed, error: reviewUpdateError } = await supabaseAdmin
    .from('reviews')
    .update({
      rating,
      what_delivered: whatDelivered.trim(),
      what_it_was_like: whatItWasLike.trim(),
      submitted_at: now,
      token_used: true,
    })
    .eq('id', review.id)
    .eq('token_used', false)
    .select('id')

  if (reviewUpdateError) {
    console.error('Failed to update review:', reviewUpdateError)
    return Response.json({ error: 'Failed to save review' }, { status: 500 })
  }
  if (!claimed || claimed.length === 0) {
    return Response.json({ error: 'This review link has already been used' }, { status: 409 })
  }

  const { error: invoiceUpdateError } = await supabaseAdmin
    .from('invoices')
    .update({ status: 'review_received', review_received_at: now, updated_at: now })
    .eq('id', review.invoice_id)

  if (invoiceUpdateError) {
    console.error('Failed to update invoice status:', invoiceUpdateError)
    return Response.json({ error: 'Failed to update invoice' }, { status: 500 })
  }

  const { data: invoice } = await supabaseAdmin
    .from('invoices')
    .select('user_id, subject, clients(name)')
    .eq('id', review.invoice_id)
    .single()

  let freelancerUsername: string | null = null

  if (invoice) {
    const rawClient = invoice.clients
    const rawClientName =
      ((Array.isArray(rawClient) ? rawClient[0] : rawClient) as { name: string } | null)?.name ?? ''
    const clientName = rawClientName ? decrypt(rawClientName) : 'Your client'

    const { data: freelancer } = await supabaseAdmin
      .from('users')
      .select('full_name, email, username')
      .eq('id', invoice.user_id)
      .single()

    if (freelancer) {
      freelancerUsername = freelancer.username ?? null
      try {
        await sendReviewReceivedEmail({
          to: freelancer.email,
          freelancerName: freelancer.full_name,
          clientName,
          dashboardUrl: `${APP_URL}/invoices`,
          rating,
          reviewPreview: whatItWasLike.trim(),
          invoiceSubject: (invoice as { subject?: string | null }).subject ?? null,
        })
      } catch (err) {
        console.error('Email send failed:', err)
      }
    }
  }

  revalidatePath('/dashboard')
  revalidatePath('/invoices')
  revalidatePath(`/invoices/${review.invoice_id}`)
  if (freelancerUsername) revalidatePath(`/${freelancerUsername}`)

  return Response.json({ success: true })
}
