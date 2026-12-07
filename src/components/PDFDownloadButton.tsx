'use client'

import dynamic from 'next/dynamic'
import type { InvoiceData, InvoiceItem, FreelancerData, ClientData } from './InvoicePDF'

interface Props {
  invoice: InvoiceData
  items: InvoiceItem[]
  freelancer: FreelancerData
  client: ClientData
}

function buildFileName(invoice: InvoiceData, client: ClientData) {
  const sanitized = client.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `${invoice.invoice_number}-${sanitized}.pdf`
}

const PDFButton = dynamic(
  async () => {
    const { PDFDownloadLink } = await import('@react-pdf/renderer')
    const { InvoicePDF } = await import('./InvoicePDF')

    return function PDFButtonInner({ invoice, items, freelancer, client }: Props) {
      return (
        <PDFDownloadLink
          document={<InvoicePDF invoice={invoice} items={items} freelancer={freelancer} client={client} />}
          fileName={buildFileName(invoice, client)}
        >
          {({ loading }: { loading: boolean }) => (
            <span className="inline-block px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors cursor-pointer">
              {loading ? 'Generating PDF…' : 'Download PDF'}
            </span>
          )}
        </PDFDownloadLink>
      )
    }
  },
  {
    ssr: false,
    loading: () => (
      <span className="inline-block px-4 py-2 border border-gray-200 text-gray-300 rounded-lg text-sm font-medium">
        Download PDF
      </span>
    ),
  }
)

export function PDFDownloadButton(props: Props) {
  return <PDFButton {...props} />
}
