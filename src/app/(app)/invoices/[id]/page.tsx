import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getInvoice, getSettings } from '@/lib/data'
import { formatMoney } from '@/lib/format'
import { PDFDownloadButton } from '@/components/PDFDownloadButton'
import { DeleteButton } from '@/components/DeleteButton'
import { deleteInvoice } from '@/app/actions/invoices'

interface Props {
  params: Promise<{ id: string }>
}

export default async function InvoiceDetailPage({ params }: Props) {
  const { id } = await params
  const found = getInvoice(id)
  if (!found) notFound()

  const { invoice, items, client } = found
  const settings = getSettings()
  const money = (n: number) => formatMoney(n, invoice.currency)

  const sections: [string, string | null][] = [
    ['Notes', invoice.notes],
    ['Terms & Conditions', invoice.terms_and_conditions],
    ['Additional Information', invoice.additional_info],
    ['Contact Details', invoice.contact_details],
  ]

  return (
    <div className="p-4 sm:p-8 max-w-4xl">
      <Link href="/invoices" className="text-sm text-gray-500 hover:text-gray-700 mb-6 inline-block">
        ← Invoices
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{invoice.invoice_number}</h1>
          {invoice.subject && <p className="text-gray-800 font-medium mt-0.5 text-sm">{invoice.subject}</p>}
          <p className="text-gray-500 mt-0.5 text-sm">
            Client: {client.name}
            {client.company ? ` · ${client.company}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <Link
            href={`/invoices/${id}/edit`}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Edit
          </Link>
          <PDFDownloadButton
            invoice={invoice}
            items={items}
            from={{
              name: settings.name,
              business_name: settings.business_name,
              email: settings.email,
              phone: settings.phone,
              address: settings.address,
            }}
            client={client}
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex flex-wrap gap-8 text-sm mb-6">
          <div>
            <p className="text-xs text-gray-400 uppercase font-medium tracking-wide mb-1">Issue date</p>
            <p className="text-gray-700">{invoice.issue_date}</p>
          </div>
          {invoice.due_date && (
            <div>
              <p className="text-xs text-gray-400 uppercase font-medium tracking-wide mb-1">Due date</p>
              <p className="text-gray-700">{invoice.due_date}</p>
            </div>
          )}
          <div>
            <p className="text-xs text-gray-400 uppercase font-medium tracking-wide mb-1">Currency</p>
            <p className="text-gray-700">{invoice.currency}</p>
          </div>
        </div>

        <div className="overflow-x-auto -mx-6 px-6 mb-6">
          <table className="w-full text-sm min-w-[380px]">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left pb-3 text-xs text-gray-400 font-medium uppercase tracking-wide">Description</th>
                <th className="text-right pb-3 text-xs text-gray-400 font-medium uppercase tracking-wide">Qty</th>
                <th className="text-right pb-3 text-xs text-gray-400 font-medium uppercase tracking-wide">Unit price</th>
                <th className="text-right pb-3 text-xs text-gray-400 font-medium uppercase tracking-wide">Amount</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => (
                <tr key={i} className="border-b border-gray-50">
                  <td className="py-3 whitespace-pre-wrap">{item.description}</td>
                  <td className="py-3 text-right text-gray-600">{item.quantity}</td>
                  <td className="py-3 text-right text-gray-600">{money(item.unit_price)}</td>
                  <td className="py-3 text-right font-medium">{money(item.amount)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3} className="pt-4 text-right font-semibold text-gray-700">Total</td>
                <td className="pt-4 text-right font-bold text-brand text-base">{money(invoice.total_amount)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {sections.some(([, text]) => text) && (
          <div className="space-y-3 mt-2">
            {sections.map(([label, text]) =>
              text ? (
                <div key={label} className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-gray-400 uppercase font-medium tracking-wide mb-1">{label}</p>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{text}</p>
                </div>
              ) : null
            )}
          </div>
        )}
      </div>

      <DeleteButton
        action={deleteInvoice.bind(null, id)}
        label="Delete invoice"
        confirmText="Delete this invoice permanently?"
      />
    </div>
  )
}
