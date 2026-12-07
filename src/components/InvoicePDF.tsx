import { Document, Page, View, Text, StyleSheet } from '@react-pdf/renderer'

export interface InvoiceItem {
  description: string
  quantity: number
  unit_price: number
  amount: number
}

export interface InvoiceData {
  invoice_number: string
  issue_date: string
  due_date: string | null
  currency: string | null
  notes: string | null
  terms_and_conditions: string | null
  additional_info: string | null
  contact_details: string | null
  total_amount: number
}

export interface FreelancerData {
  full_name: string
  title: string | null
  email: string | null
}

export interface ClientData {
  name: string
  company: string | null
  email: string | null
}

interface Props {
  invoice: InvoiceData
  items: InvoiceItem[]
  freelancer: FreelancerData
  client: ClientData
}

const s = StyleSheet.create({
  page: { padding: 48, fontFamily: 'Helvetica', fontSize: 10, color: '#1e293b' },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 36 },
  freelancerBlock: {},
  name: { fontSize: 20, fontFamily: 'Helvetica-Bold', color: '#0F6E56', marginBottom: 3 },
  title: { fontSize: 11, color: '#64748b' },
  email: { fontSize: 9, color: '#94a3b8', marginTop: 2 },
  billTo: {},
  billToLabel: { fontSize: 8, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  billToName: { fontSize: 12, fontFamily: 'Helvetica-Bold' },
  billToCompany: { fontSize: 10, color: '#64748b', marginTop: 2 },
  billToEmail: { fontSize: 9, color: '#94a3b8', marginTop: 2 },
  meta: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 28 },
  metaBlock: { gap: 3 },
  label: { fontSize: 8, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1 },
  value: { fontSize: 11, fontFamily: 'Helvetica-Bold' },
  thRow: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginBottom: 1,
  },
  th: { fontSize: 8, color: '#64748b', textTransform: 'uppercase', fontFamily: 'Helvetica-Bold' },
  tdRow: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingVertical: 7,
    borderBottom: '1 solid #f1f5f9',
  },
  td: { fontSize: 10 },
  col1: { flex: 3 },
  col2: { flex: 1, textAlign: 'right' },
  col3: { flex: 1, textAlign: 'right' },
  col4: { flex: 1, textAlign: 'right' },
  totalsSection: { marginTop: 10, paddingRight: 8, alignItems: 'flex-end', gap: 4 },
  totalRow: { flexDirection: 'row', gap: 16 },
  subtotalLabel: { fontSize: 10, color: '#64748b', minWidth: 60, textAlign: 'right' },
  subtotalValue: { fontSize: 10, color: '#64748b', minWidth: 70, textAlign: 'right' },
  totalLabel: { fontFamily: 'Helvetica-Bold', fontSize: 12, minWidth: 60, textAlign: 'right' },
  totalValue: { fontFamily: 'Helvetica-Bold', fontSize: 14, color: '#0F6E56', minWidth: 70, textAlign: 'right' },
  divider: { borderBottom: '1 solid #e2e8f0', width: 180, marginVertical: 4 },
  notes: { marginTop: 28, padding: 12, backgroundColor: '#f8fafc' },
  notesLabel: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 8,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },
})

function fmt(n: number, symbol: string) {
  return `${symbol}${Number(n).toFixed(2)}`
}

export function InvoicePDF({ invoice, items, freelancer, client }: Props) {
  const subtotal = items.reduce((sum, item) => sum + Number(item.amount), 0)
  const currencySymbol = invoice.currency === 'INR' ? '₹' : '$'

  return (
    <Document>
      <Page size="A4" style={s.page}>
        {/* Header: freelancer info + bill to */}
        <View style={s.header}>
          <View style={s.freelancerBlock}>
            <Text style={s.name}>{freelancer.full_name}</Text>
            {freelancer.title ? <Text style={s.title}>{freelancer.title}</Text> : null}
            {freelancer.email ? <Text style={s.email}>{freelancer.email}</Text> : null}
          </View>
          <View style={s.billTo}>
            <Text style={s.billToLabel}>Bill to</Text>
            <Text style={s.billToName}>{client.name}</Text>
            {client.company ? <Text style={s.billToCompany}>{client.company}</Text> : null}
            {client.email ? <Text style={s.billToEmail}>{client.email}</Text> : null}
          </View>
        </View>

        {/* Invoice meta */}
        <View style={s.meta}>
          <View style={s.metaBlock}>
            <Text style={s.label}>Invoice</Text>
            <Text style={s.value}>{invoice.invoice_number}</Text>
          </View>
          <View style={s.metaBlock}>
            <Text style={s.label}>Issue date</Text>
            <Text style={s.value}>{invoice.issue_date}</Text>
          </View>
          {invoice.due_date ? (
            <View style={s.metaBlock}>
              <Text style={s.label}>Due date</Text>
              <Text style={s.value}>{invoice.due_date}</Text>
            </View>
          ) : null}
        </View>

        {/* Line items */}
        <View>
          <View style={s.thRow}>
            <Text style={[s.th, s.col1]}>Description</Text>
            <Text style={[s.th, s.col2]}>Qty</Text>
            <Text style={[s.th, s.col3]}>Unit price</Text>
            <Text style={[s.th, s.col4]}>Amount</Text>
          </View>
          {items.map((item, i) => (
            <View key={i} style={s.tdRow}>
              <Text style={[s.td, s.col1]}>{item.description}</Text>
              <Text style={[s.td, s.col2]}>{item.quantity}</Text>
              <Text style={[s.td, s.col3]}>{fmt(item.unit_price, currencySymbol)}</Text>
              <Text style={[s.td, s.col4]}>{fmt(item.amount, currencySymbol)}</Text>
            </View>
          ))}
        </View>

        {/* Subtotal + Total */}
        <View style={s.totalsSection}>
          <View style={s.totalRow}>
            <Text style={s.subtotalLabel}>Subtotal</Text>
            <Text style={s.subtotalValue}>{fmt(subtotal, currencySymbol)}</Text>
          </View>
          <View style={s.divider} />
          <View style={s.totalRow}>
            <Text style={s.totalLabel}>Total</Text>
            <Text style={s.totalValue}>{fmt(invoice.total_amount, currencySymbol)}</Text>
          </View>
        </View>

        {invoice.notes ? (
          <View style={s.notes}>
            <Text style={s.notesLabel}>Notes</Text>
            <Text style={s.td}>{invoice.notes}</Text>
          </View>
        ) : null}
        {invoice.terms_and_conditions ? (
          <View style={s.notes}>
            <Text style={s.notesLabel}>Terms &amp; Conditions</Text>
            <Text style={s.td}>{invoice.terms_and_conditions}</Text>
          </View>
        ) : null}
        {invoice.additional_info ? (
          <View style={s.notes}>
            <Text style={s.notesLabel}>Additional Information</Text>
            <Text style={s.td}>{invoice.additional_info}</Text>
          </View>
        ) : null}
        {invoice.contact_details ? (
          <View style={s.notes}>
            <Text style={s.notesLabel}>Contact Details</Text>
            <Text style={s.td}>{invoice.contact_details}</Text>
          </View>
        ) : null}
      </Page>
    </Document>
  )
}
