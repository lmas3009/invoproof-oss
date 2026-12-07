'use client'

import dynamic from 'next/dynamic'
import type { PDFInvoice, PDFInvoiceItem, PDFFrom, PDFClient } from './InvoicePDF'

interface Props {
  invoice: PDFInvoice
  items: PDFInvoiceItem[]
  from: PDFFrom
  client: PDFClient
}

function buildFileName(invoice: PDFInvoice, client: PDFClient) {
  const slug = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  return [slug(invoice.invoice_number), slug(client.name)].filter(Boolean).join('-') + '.pdf'
}

// react-pdf only runs in the browser, so load it on demand with SSR disabled.
const PDFButton = dynamic(
  async () => {
    const { PDFDownloadLink } = await import('@react-pdf/renderer')
    const { InvoicePDF } = await import('./InvoicePDF')

    return function PDFButtonInner({ invoice, items, from, client }: Props) {
      return (
        <PDFDownloadLink
          document={<InvoicePDF invoice={invoice} items={items} from={from} client={client} />}
          fileName={buildFileName(invoice, client)}
        >
          {({ loading }: { loading: boolean }) => (
            <span className="inline-block px-4 py-2 bg-brand text-white rounded-lg text-sm font-semibold hover:bg-brand-dark transition-colors cursor-pointer">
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
      <span className="inline-block px-4 py-2 bg-brand/40 text-white rounded-lg text-sm font-semibold">
        Download PDF
      </span>
    ),
  }
)

export function PDFDownloadButton(props: Props) {
  return <PDFButton {...props} />
}
