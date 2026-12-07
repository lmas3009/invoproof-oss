import { NextRequest } from 'next/server'
import { revalidatePath } from 'next/cache'
import { supabaseAdmin } from '@/lib/supabase/admin'

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params

  if (!/^[0-9a-f]{64}$/.test(token)) {
    return Response.json({ error: 'Invalid token' }, { status: 400 })
  }

  const { data: invoice, error } = await supabaseAdmin
    .from('invoices')
    .select('id, status, token_expires_at')
    .eq('invoice_token', token)
    .single()

  if (error || !invoice) {
    return Response.json({ error: 'Invoice not found' }, { status: 404 })
  }

  if (invoice.token_expires_at && new Date() > new Date(invoice.token_expires_at)) {
    return Response.json({ error: 'Invoice link has expired' }, { status: 410 })
  }

  if (!['sent', 'viewed'].includes(invoice.status)) {
    return Response.json({ error: 'Cannot mark this invoice as under review' }, { status: 409 })
  }

  const now = new Date().toISOString()

  // Conditional update so a concurrent payment confirmation can't be
  // overwritten back to under_review.
  const { data: updated, error: updateError } = await supabaseAdmin
    .from('invoices')
    .update({ status: 'under_review', under_review_at: now, updated_at: now })
    .eq('id', invoice.id)
    .in('status', ['sent', 'viewed'])
    .select('id')

  if (updateError) {
    console.error('Failed to mark invoice under review:', updateError)
    return Response.json({ error: 'Failed to update invoice' }, { status: 500 })
  }
  if (!updated || updated.length === 0) {
    return Response.json({ error: 'Cannot mark this invoice as under review' }, { status: 409 })
  }

  revalidatePath('/dashboard')
  revalidatePath('/invoices')
  revalidatePath(`/invoices/${invoice.id}`)

  return Response.json({ success: true })
}
