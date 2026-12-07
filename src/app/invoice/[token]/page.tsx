import { supabaseAdmin } from '@/lib/supabase/admin'
import { decryptClient } from '@/lib/crypto'
import { Logo } from '@/components/Logo'
import { ConfirmPaymentButton } from '@/components/ConfirmPaymentButton'
import { PDFDownloadButton } from '@/components/PDFDownloadButton'
import { UnderReviewButton } from '@/components/UnderReviewButton'

interface Props {
  params: Promise<{ token: string }>
}

export default async function ClientInvoicePage({ params }: Props) {
  const { token } = await params

  if (!/^[0-9a-f]{64}$/.test(token)) {
    return <InvoiceError title="Invoice not found" body="This invoice link is invalid or has been removed." />
  }

  const { data: invoice, error } = await supabaseAdmin
    .from('invoices')
    .select('*')
    .eq('invoice_token', token)
    .single()

  if (error || !invoice) {
    return <InvoiceError title="Invoice not found" body="This invoice link is invalid or has been removed." />
  }

  if (invoice.token_expires_at && new Date() > new Date(invoice.token_expires_at)) {
    return <InvoiceError title="Link expired" body="This invoice link has expired. Please contact the sender for a new link." />
  }

  // Mark as viewed — only fires once (WHERE status = 'sent')
  if (invoice.status === 'sent') {
    await supabaseAdmin
      .from('invoices')
      .update({
        status: 'viewed',
        viewed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('invoice_token', token)
      .eq('status', 'sent')
  }

  const [{ data: items }, { data: freelancer }, { data: clientRow }] = await Promise.all([
    supabaseAdmin.from('invoice_items').select('*').eq('invoice_id', invoice.id),
    supabaseAdmin.from('users').select('full_name, title, email').eq('id', invoice.user_id).single(),
    supabaseAdmin.from('clients').select('name, company, email').eq('id', invoice.client_id).single(),
  ])

  const rawClientRow = { name: clientRow?.name ?? '', company: clientRow?.company ?? null, email: clientRow?.email ?? null }
  const client = decryptClient(rawClientRow)
  const isConfirmed = ['paid', 'review_requested', 'review_received'].includes(invoice.status)

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-4">
        {/* Freelancer header */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">{freelancer?.full_name}</h2>
              {freelancer?.title && (
                <p className="text-gray-500 text-sm mt-0.5">{freelancer.title}</p>
              )}
              {freelancer?.email && (
                <p className="text-gray-400 text-xs mt-0.5">{freelancer.email}</p>
              )}
            </div>
            <Logo size="sm" />
          </div>
        </div>

        {/* Invoice card */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <p className="text-xs text-gray-400 uppercase font-medium tracking-wide mb-1">
                Invoice
              </p>
              <p className="text-lg font-bold text-gray-900">{invoice.invoice_number}</p>
              {invoice.subject && (
                <p className="text-sm font-medium text-gray-700 mt-0.5">{invoice.subject}</p>
              )}
              {client.name && (
                <p className="text-sm text-gray-500 mt-1">
                  {client.name}
                  {client.company ? ` · ${client.company}` : ''}
                </p>
              )}
              {client.email && (
                <p className="text-xs text-gray-400 mt-0.5">{client.email}</p>
              )}
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400 uppercase font-medium tracking-wide mb-1">
                Total due
              </p>
              <p className="text-2xl font-bold text-brand">
                {invoice.currency === 'INR' ? '₹' : '$'}{Number(invoice.total_amount).toFixed(2)}
              </p>
            </div>
          </div>

          <div className="flex gap-6 text-sm mb-6">
            <div>
              <p className="text-xs text-gray-400 uppercase font-medium tracking-wide mb-1">
                Issue date
              </p>
              <p className="text-gray-700">{invoice.issue_date}</p>
            </div>
            {invoice.due_date && (
              <div>
                <p className="text-xs text-gray-400 uppercase font-medium tracking-wide mb-1">
                  Due date
                </p>
                <p className="text-gray-700">{invoice.due_date}</p>
              </div>
            )}
          </div>

          <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full text-sm mb-4 min-w-[400px]">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left pb-2 text-xs text-gray-400 font-medium uppercase tracking-wide">
                  Description
                </th>
                <th className="text-right pb-2 text-xs text-gray-400 font-medium uppercase tracking-wide">
                  Qty
                </th>
                <th className="text-right pb-2 text-xs text-gray-400 font-medium uppercase tracking-wide">
                  Price
                </th>
                <th className="text-right pb-2 text-xs text-gray-400 font-medium uppercase tracking-wide">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {(items ?? []).map((item) => (
                <tr key={item.id} className="border-b border-gray-50">
                  <td className="py-2.5">{item.description}</td>
                  <td className="py-2.5 text-right text-gray-600">{item.quantity}</td>
                  <td className="py-2.5 text-right text-gray-600">
                    {invoice.currency === 'INR' ? '₹' : '$'}{Number(item.unit_price).toFixed(2)}
                  </td>
                  <td className="py-2.5 text-right font-medium">
                    {invoice.currency === 'INR' ? '₹' : '$'}{Number(item.amount).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3} className="pt-3 text-right font-semibold text-gray-700">
                  Total
                </td>
                <td className="pt-3 text-right font-bold text-brand text-base">
                  {invoice.currency === 'INR' ? '₹' : '$'}{Number(invoice.total_amount).toFixed(2)}
                </td>
              </tr>
            </tfoot>
          </table>
          </div>

          {(invoice.notes || invoice.terms_and_conditions || invoice.additional_info || invoice.contact_details) && (
            <div className="space-y-3">
              {invoice.notes && (
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400 uppercase font-medium tracking-wide mb-1">Notes</p>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{invoice.notes}</p>
                </div>
              )}
              {invoice.terms_and_conditions && (
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400 uppercase font-medium tracking-wide mb-1">Terms &amp; Conditions</p>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{invoice.terms_and_conditions}</p>
                </div>
              )}
              {invoice.additional_info && (
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400 uppercase font-medium tracking-wide mb-1">Additional Information</p>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{invoice.additional_info}</p>
                </div>
              )}
              {invoice.contact_details && (
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400 uppercase font-medium tracking-wide mb-1">Contact Details</p>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{invoice.contact_details}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <PDFDownloadButton
            invoice={invoice}
            items={items ?? []}
            freelancer={freelancer ?? { full_name: '', title: null, email: null }}
            client={client}
          />

          {isConfirmed ? (
            <div className="text-center bg-green-50 border border-green-200 rounded-xl p-5">
              <p className="text-green-800 font-semibold">Payment already confirmed.</p>
              <p className="text-green-700 text-sm mt-1">Thank you for your payment!</p>
            </div>
          ) : (
            <>
              {invoice.status === 'under_review' && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-center">
                  <p className="text-amber-800 text-sm font-medium">You've marked this invoice as under review.</p>
                  <p className="text-amber-700 text-xs mt-0.5">Confirm payment below once you're ready.</p>
                </div>
              )}
              {['sent', 'viewed'].includes(invoice.status) && (
                <UnderReviewButton token={token} />
              )}
              <ConfirmPaymentButton token={token} freelancerName={freelancer?.full_name ?? ''} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function InvoiceError({ title, body }: { title: string; body: string }) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-gray-200 p-8 max-w-md w-full text-center">
        <h1 className="text-xl font-bold text-gray-900">{title}</h1>
        <p className="text-gray-500 mt-2 text-sm">{body}</p>
      </div>
    </div>
  )
}
