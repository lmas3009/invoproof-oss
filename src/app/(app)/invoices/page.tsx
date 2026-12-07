import Link from 'next/link'
import { listInvoices, getSettings } from '@/lib/data'
import { formatMoney } from '@/lib/format'

export const metadata = { title: 'Invoices' }

export default function InvoicesPage() {
  const invoices = listInvoices()
  const settings = getSettings()
  const hasDetails = Boolean(settings.name || settings.business_name)

  return (
    <div className="p-4 sm:p-8 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
        <Link
          href="/invoices/new"
          className="bg-brand text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-brand-dark transition-colors"
        >
          New invoice
        </Link>
      </div>

      {!hasDetails && (
        <div className="mb-6 bg-brand-hover border border-brand-light rounded-lg px-4 py-3 text-sm text-brand flex flex-wrap items-center justify-between gap-2">
          <span>Add your name and business details so they appear on your invoices.</span>
          <Link href="/settings" className="font-semibold hover:underline whitespace-nowrap">
            Go to Settings →
          </Link>
        </div>
      )}

      {invoices.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
          <p className="text-gray-400 text-sm">
            No invoices yet.{' '}
            <Link href="/invoices/new" className="text-brand hover:underline">
              Create your first one →
            </Link>
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[560px]">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  {['Invoice #', 'Client', 'Subject', 'Date'].map((h) => (
                    <th key={h} className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">
                      {h}
                    </th>
                  ))}
                  <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice) => (
                  <tr key={invoice.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <Link href={`/invoices/${invoice.id}`} className="font-medium text-brand hover:underline">
                        {invoice.invoice_number}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-gray-700">{invoice.client_name}</td>
                    <td className="px-6 py-4 text-gray-500">{invoice.subject ?? '—'}</td>
                    <td className="px-6 py-4 text-gray-500">{invoice.issue_date}</td>
                    <td className="px-6 py-4 text-right font-medium">{formatMoney(invoice.total_amount, invoice.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
