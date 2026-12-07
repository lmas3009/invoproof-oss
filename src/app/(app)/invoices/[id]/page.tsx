import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { StatusTracker } from '@/components/StatusTracker'
import { SendInvoiceButton } from '@/components/SendInvoiceButton'
import { CopyLinkButton } from '@/components/CopyLinkButton'
import { PDFDownloadButton } from '@/components/PDFDownloadButton'
import { CaseStudyPrompt } from '@/components/CaseStudyPrompt'
import { ResendReviewButton } from '@/components/ResendReviewButton'
import { ResendInvoiceButton } from '@/components/ResendInvoiceButton'
import { decrypt } from '@/lib/crypto'
import { APP_URL } from '@/lib/app-url'

interface Props {
  params: Promise<{ id: string }>
}

export default async function InvoiceDetailPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: invoice } = await supabase
    .from('invoices')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!invoice) notFound()

  const [{ data: items }, { data: clientRow }, { data: freelancer }, { data: caseStudy }] =
    await Promise.all([
      supabase.from('invoice_items').select('*').eq('invoice_id', id),
      supabase.from('clients').select('id, name, company, email').eq('id', invoice.client_id).single(),
      supabase.from('users').select('full_name, title, email').eq('id', user.id).single(),
      supabase.from('case_studies').select('id').eq('invoice_id', id).maybeSingle(),
    ])

  const client = {
    name: clientRow?.name ? decrypt(clientRow.name) : '',
    company: clientRow?.company ? decrypt(clientRow.company) : null,
    email: clientRow?.email ? decrypt(clientRow.email) : null,
  }
  const appUrl = APP_URL
  const shareLink = invoice.invoice_token ? `${appUrl}/invoice/${invoice.invoice_token}` : null
  const showCaseStudyPrompt = invoice.status === 'review_received' && !caseStudy

  return (
    <div className="p-4 sm:p-8 max-w-4xl">
      <Link href="/invoices" className="text-sm text-gray-500 hover:text-gray-700 mb-6 inline-block">
        ← Invoices
      </Link>

      {showCaseStudyPrompt && (
        <div className="mb-6">
          <CaseStudyPrompt invoiceId={id} clientName={client.name || 'Your client'} />
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{invoice.invoice_number}</h1>
          {invoice.subject && (
            <p className="text-gray-800 font-medium mt-0.5 text-sm">{invoice.subject}</p>
          )}
          <p className="text-gray-500 mt-0.5 text-sm">Client: {client.name || '—'}</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {invoice.status === 'draft' && (
            <Link
              href={`/invoices/${id}/edit`}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              Edit
            </Link>
          )}
          <PDFDownloadButton
            invoice={invoice}
            items={items ?? []}
            freelancer={freelancer ?? { full_name: '', title: null, email: null }}
            client={client}
          />
          {invoice.status === 'draft' && (
            <SendInvoiceButton invoiceId={invoice.id} appUrl={appUrl} />
          )}
          {invoice.status !== 'draft' && shareLink && (
            <CopyLinkButton link={shareLink} />
          )}
          {['sent', 'viewed'].includes(invoice.status) && (
            <ResendInvoiceButton invoiceId={invoice.id} />
          )}
          {invoice.status === 'review_requested' && (
            <ResendReviewButton invoiceId={invoice.id} />
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-5">Invoice status</h2>
        <div className="overflow-x-auto -mx-2 px-2">
        <div className="min-w-[540px]">
        <StatusTracker
          status={invoice.status}
          createdAt={invoice.created_at}
          sentAt={invoice.sent_at}
          viewedAt={invoice.viewed_at}
          underReviewAt={invoice.under_review_at}
          paidAt={invoice.paid_at}
          reviewRequestedAt={invoice.review_requested_at}
          reviewReceivedAt={invoice.review_received_at}
        />
        </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex gap-8 text-sm mb-6">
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

        <div className="overflow-x-auto -mx-6 px-6 mb-6">
        <table className="w-full text-sm min-w-[380px]">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left pb-3 text-xs text-gray-400 font-medium uppercase tracking-wide">
                Description
              </th>
              <th className="text-right pb-3 text-xs text-gray-400 font-medium uppercase tracking-wide">
                Qty
              </th>
              <th className="text-right pb-3 text-xs text-gray-400 font-medium uppercase tracking-wide">
                Unit price
              </th>
              <th className="text-right pb-3 text-xs text-gray-400 font-medium uppercase tracking-wide">
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            {(items ?? []).map((item) => (
              <tr key={item.id} className="border-b border-gray-50">
                <td className="py-3">{item.description}</td>
                <td className="py-3 text-right text-gray-600">{item.quantity}</td>
                <td className="py-3 text-right text-gray-600">
                  {invoice.currency === 'INR' ? '₹' : '$'}{Number(item.unit_price).toFixed(2)}
                </td>
                <td className="py-3 text-right font-medium">{invoice.currency === 'INR' ? '₹' : '$'}{Number(item.amount).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3} className="pt-4 text-right font-semibold text-gray-700">
                Total
              </td>
              <td className="pt-4 text-right font-bold text-brand text-base">
                {invoice.currency === 'INR' ? '₹' : '$'}{Number(invoice.total_amount).toFixed(2)}
              </td>
            </tr>
          </tfoot>
        </table>
        </div>

        {(invoice.notes || invoice.terms_and_conditions || invoice.additional_info || invoice.contact_details) && (
          <div className="space-y-3 mt-2">
            {invoice.notes && (
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-400 uppercase font-medium tracking-wide mb-1">Notes</p>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{invoice.notes}</p>
              </div>
            )}
            {invoice.terms_and_conditions && (
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-400 uppercase font-medium tracking-wide mb-1">Terms &amp; Conditions</p>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{invoice.terms_and_conditions}</p>
              </div>
            )}
            {invoice.additional_info && (
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-400 uppercase font-medium tracking-wide mb-1">Additional Information</p>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{invoice.additional_info}</p>
              </div>
            )}
            {invoice.contact_details && (
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-400 uppercase font-medium tracking-wide mb-1">Contact Details</p>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{invoice.contact_details}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
