import { Document, Page, View, Text, StyleSheet } from '@react-pdf/renderer'

export interface PDFInvoiceItem {
  description: string
  quantity: number
  unit_price: number
  amount: number
}

export interface PDFInvoice {
  invoice_number: string
  subject: string | null
  issue_date: string
  due_date: string | null
  currency: string
  notes: string | null
  terms_and_conditions: string | null
  additional_info: string | null
  contact_details: string | null
  total_amount: number
}

/** You — from Settings. */
export interface PDFFrom {
  name: string
  business_name: string
  email: string
  phone: string
  address: string
}

export interface PDFClient {
  name: string
  company: string
  email: string
  address: string
}

interface Props {
  invoice: PDFInvoice
  items: PDFInvoiceItem[]
  from: PDFFrom
  client: PDFClient
}

const s = StyleSheet.create({
  page: { padding: 48, fontFamily: 'Helvetica', fontSize: 10, color: '#1e293b' },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 36, gap: 24 },
  block: { maxWidth: 240 },
  name: { fontSize: 20, fontFamily: 'Helvetica-Bold', color: '#0F6E56', marginBottom: 3 },
  business: { fontSize: 11, color: '#64748b' },
  small: { fontSize: 9, color: '#64748b', marginTop: 2 },
  label: { fontSize: 8, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  billToName: { fontSize: 12, fontFamily: 'Helvetica-Bold' },
  billToCompany: { fontSize: 10, color: '#64748b', marginTop: 2 },
  subject: { fontSize: 12, fontFamily: 'Helvetica-Bold', marginBottom: 16 },
  meta: { flexDirection: 'row', gap: 48, marginBottom: 28 },
  value: { fontSize: 11, fontFamily: 'Helvetica-Bold' },
  thRow: { flexDirection: 'row', backgroundColor: '#f1f5f9', paddingHorizontal: 8, paddingVertical: 6, marginBottom: 1 },
  th: { fontSize: 8, color: '#64748b', textTransform: 'uppercase', fontFamily: 'Helvetica-Bold' },
  tdRow: { flexDirection: 'row', paddingHorizontal: 8, paddingVertical: 7, borderBottom: '1 solid #f1f5f9' },
  td: { fontSize: 10 },
  col1: { flex: 3 },
  col2: { flex: 1, textAlign: 'right' },
  col3: { flex: 1, textAlign: 'right' },
  col4: { flex: 1, textAlign: 'right' },
  totalsSection: { marginTop: 10, paddingRight: 8, alignItems: 'flex-end' },
  totalRow: { flexDirection: 'row', gap: 16 },
  totalLabel: { fontFamily: 'Helvetica-Bold', fontSize: 12, minWidth: 60, textAlign: 'right' },
  totalValue: { fontFamily: 'Helvetica-Bold', fontSize: 14, color: '#0F6E56', minWidth: 70, textAlign: 'right' },
  notes: { marginTop: 20, padding: 12, backgroundColor: '#f8fafc' },
  notesLabel: { fontFamily: 'Helvetica-Bold', fontSize: 8, color: '#64748b', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 },
})

// The built-in Helvetica font has no ₹ glyph, so INR uses "Rs." in the PDF.
function symbolFor(currency: string) {
  return currency === 'INR' ? 'Rs. ' : '$'
}

function fmt(n: number, symbol: string) {
  return `${symbol}${Number(n).toFixed(2)}`
}

export function InvoicePDF({ invoice, items, from, client }: Props) {
  const symbol = symbolFor(invoice.currency)
  const fromName = from.name || from.business_name

  const sections: [string, string | null][] = [
    ['Notes', invoice.notes],
    ['Terms & Conditions', invoice.terms_and_conditions],
    ['Additional Information', invoice.additional_info],
    ['Contact Details', invoice.contact_details],
  ]

  return (
    <Document title={`Invoice ${invoice.invoice_number}`}>
      <Page size="A4" style={s.page}>
        <View style={s.header}>
          <View style={s.block}>
            {fromName ? <Text style={s.name}>{fromName}</Text> : null}
            {from.name && from.business_name ? <Text style={s.business}>{from.business_name}</Text> : null}
            {from.address ? <Text style={s.small}>{from.address}</Text> : null}
            {from.email ? <Text style={s.small}>{from.email}</Text> : null}
            {from.phone ? <Text style={s.small}>{from.phone}</Text> : null}
          </View>
          <View style={s.block}>
            <Text style={s.label}>Bill to</Text>
            <Text style={s.billToName}>{client.name}</Text>
            {client.company ? <Text style={s.billToCompany}>{client.company}</Text> : null}
            {client.address ? <Text style={s.small}>{client.address}</Text> : null}
            {client.email ? <Text style={s.small}>{client.email}</Text> : null}
          </View>
        </View>

        {invoice.subject ? <Text style={s.subject}>{invoice.subject}</Text> : null}

        <View style={s.meta}>
          <View>
            <Text style={s.label}>Invoice</Text>
            <Text style={s.value}>{invoice.invoice_number}</Text>
          </View>
          <View>
            <Text style={s.label}>Issue date</Text>
            <Text style={s.value}>{invoice.issue_date}</Text>
          </View>
          {invoice.due_date ? (
            <View>
              <Text style={s.label}>Due date</Text>
              <Text style={s.value}>{invoice.due_date}</Text>
            </View>
          ) : null}
        </View>

        <View>
          <View style={s.thRow}>
            <Text style={[s.th, s.col1]}>Description</Text>
            <Text style={[s.th, s.col2]}>Qty</Text>
            <Text style={[s.th, s.col3]}>Unit price</Text>
            <Text style={[s.th, s.col4]}>Amount</Text>
          </View>
          {items.map((item, i) => (
            <View key={i} style={s.tdRow} wrap={false}>
              <Text style={[s.td, s.col1]}>{item.description}</Text>
              <Text style={[s.td, s.col2]}>{item.quantity}</Text>
              <Text style={[s.td, s.col3]}>{fmt(item.unit_price, symbol)}</Text>
              <Text style={[s.td, s.col4]}>{fmt(item.amount, symbol)}</Text>
            </View>
          ))}
        </View>

        <View style={s.totalsSection}>
          <View style={s.totalRow}>
            <Text style={s.totalLabel}>Total</Text>
            <Text style={s.totalValue}>{fmt(invoice.total_amount, symbol)}</Text>
          </View>
        </View>

        {sections.map(([label, text]) =>
          text ? (
            <View key={label} style={s.notes} wrap={false}>
              <Text style={s.notesLabel}>{label}</Text>
              <Text style={s.td}>{text}</Text>
            </View>
          ) : null
        )}
      </Page>
    </Document>
  )
}
