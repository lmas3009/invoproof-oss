import { Document, Page, View, Text, Image, StyleSheet, Font } from '@react-pdf/renderer'
import { computeTotals, titleLabel } from '@/lib/totals'

// Wrap on whole words only; react-pdf hyphenates mid-word by default.
Font.registerHyphenationCallback((word) => [word])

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
  template: string
  title: string
  po_number: string | null
  tax_rate: number
  shipping_fee: number
  other_fee: number
}

/** You — from Settings. */
export interface PDFFrom {
  name: string
  business_name: string
  email: string
  phone: string
  address: string
  logo: string
  bank_name: string
  account_name: string
  account_number: string
  swift_bic: string
  routing_code: string
}

export interface PDFClient {
  name: string
  company: string
  email: string
  phone: string
  address: string
}

interface Props {
  invoice: PDFInvoice
  items: PDFInvoiceItem[]
  from: PDFFrom
  client: PDFClient
}

// ── Shared ──────────────────────────────────────────────────────────────────

// The built-in PDF fonts have no ₹ glyph, so INR uses "Rs." in the PDF.
function money(n: number, currency: string) {
  const value = Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return currency === 'INR' ? `Rs. ${value}` : `$${value}`
}

function qty(n: number) {
  return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(2)))
}

function rate(n: number) {
  return `${Number(n.toFixed(3))}%`
}

function prepare({ invoice, items, from }: Props) {
  const totals = computeTotals({
    items: items.map((i) => ({ quantity: i.quantity, unitPrice: i.unit_price })),
    taxRate: invoice.tax_rate,
    shippingFee: invoice.shipping_fee,
    otherFee: invoice.other_fee,
  })
  const fmt = (n: number) => money(n, invoice.currency)
  const extras: [string, string | null][] = [
    ['Notes', invoice.notes],
    ['Terms & Conditions', invoice.terms_and_conditions],
    ['Additional Information', invoice.additional_info],
    ['Contact Details', invoice.contact_details],
  ]
  const payment: [string, string][] = (
    [
      ['Bank', from.bank_name],
      ['Account name', from.account_name],
      ['Account no.', from.account_number],
      ['SWIFT/BIC', from.swift_bic],
      ['IFSC / Routing', from.routing_code],
    ] as [string, string][]
  ).filter(([, v]) => v)
  return {
    totals,
    fmt,
    extras: extras.filter(([, v]) => v) as [string, string][],
    payment,
    title: titleLabel(invoice.title),
    senderName: from.business_name || from.name,
  }
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return (parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] ?? '').slice(0, 2)).toUpperCase()
}

// ── Minimal (black & white) ─────────────────────────────────────────────────

const m = StyleSheet.create({
  page: { paddingTop: 48, paddingBottom: 56, paddingHorizontal: 52, fontFamily: 'Helvetica', fontSize: 10, color: '#111111' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 44 },
  logo: { maxWidth: 120, maxHeight: 56, objectFit: 'contain' },
  monogram: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#111111', alignItems: 'center', justifyContent: 'center' },
  monogramText: { color: '#ffffff', fontFamily: 'Times-Roman', fontSize: 18 },
  title: { fontFamily: 'Times-Roman', fontSize: 40, letterSpacing: 0.5 },
  parties: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30, gap: 24 },
  partyLabel: { fontFamily: 'Helvetica-Bold', fontSize: 10, marginBottom: 6 },
  line: { fontSize: 10, color: '#333333', marginBottom: 2.5 },
  right: { alignItems: 'flex-end', textAlign: 'right' },
  subject: { fontFamily: 'Helvetica-Bold', fontSize: 11, marginBottom: 14 },
  thRow: { flexDirection: 'row', paddingVertical: 8, borderBottom: '1.5 solid #111111' },
  th: { fontFamily: 'Helvetica-Bold', fontSize: 10 },
  tdRow: { flexDirection: 'row', paddingVertical: 10, borderBottom: '0.75 solid #9ca3af' },
  td: { fontSize: 10, color: '#222222' },
  cItem: { flex: 3.2, paddingRight: 8 },
  cQty: { flex: 1.1 },
  cPrice: { flex: 1.3 },
  cTotal: { flex: 1.1, textAlign: 'right' },
  totals: { alignItems: 'flex-end', marginTop: 14 },
  sumRow: { flexDirection: 'row', width: 210, justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 4 },
  sumLabel: { fontFamily: 'Helvetica-Bold', fontSize: 10 },
  sumValue: { fontSize: 10 },
  totalBar: { flexDirection: 'row', width: 210, justifyContent: 'space-between', backgroundColor: '#1f1f1f', paddingHorizontal: 12, paddingVertical: 10, marginTop: 8 },
  totalText: { color: '#ffffff', fontFamily: 'Helvetica-Bold', fontSize: 15 },
  extra: { marginTop: 18 },
  extraLabel: { fontFamily: 'Helvetica-Bold', fontSize: 9, marginBottom: 3 },
  thanks: { fontFamily: 'Times-Italic', fontSize: 34, marginTop: 34, marginBottom: 26 },
  bottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24 },
  senderName: { fontFamily: 'Times-Roman', fontSize: 16, marginBottom: 4 },
})

function MinimalTemplate(props: Props) {
  const { invoice, items, from, client } = props
  const { totals, fmt, extras, payment, title, senderName } = prepare(props)

  return (
    <Page size="A4" style={m.page}>
      <View style={m.top}>
        {from.logo ? (
          // eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image, not an HTML img
          <Image src={from.logo} style={m.logo} />
        ) : senderName ? (
          <View style={m.monogram}>
            <Text style={m.monogramText}>{initials(senderName)}</Text>
          </View>
        ) : (
          <View />
        )}
        <Text style={m.title}>{title}</Text>
      </View>

      <View style={m.parties}>
        <View style={{ maxWidth: 260 }}>
          <Text style={m.partyLabel}>Billed to:</Text>
          <Text style={m.line}>{client.name}</Text>
          {client.company ? <Text style={m.line}>{client.company}</Text> : null}
          {client.phone ? <Text style={m.line}>{client.phone}</Text> : null}
          {client.address ? <Text style={m.line}>{client.address}</Text> : null}
          {client.email ? <Text style={m.line}>{client.email}</Text> : null}
        </View>
        <View style={m.right}>
          <Text style={m.line}>Invoice No. {invoice.invoice_number}</Text>
          <Text style={m.line}>{invoice.issue_date}</Text>
          {invoice.due_date ? <Text style={m.line}>Due {invoice.due_date}</Text> : null}
          {invoice.po_number ? <Text style={m.line}>PO No. {invoice.po_number}</Text> : null}
        </View>
      </View>

      {invoice.subject ? <Text style={m.subject}>{invoice.subject}</Text> : null}

      <View style={m.thRow}>
        <Text style={[m.th, m.cItem]}>Item</Text>
        <Text style={[m.th, m.cQty]}>Quantity</Text>
        <Text style={[m.th, m.cPrice]}>Unit Price</Text>
        <Text style={[m.th, m.cTotal]}>Total</Text>
      </View>
      {items.map((item, i) => (
        <View key={i} style={m.tdRow} wrap={false}>
          <Text style={[m.td, m.cItem]}>{item.description}</Text>
          <Text style={[m.td, m.cQty]}>{qty(item.quantity)}</Text>
          <Text style={[m.td, m.cPrice]}>{fmt(item.unit_price)}</Text>
          <Text style={[m.td, m.cTotal]}>{fmt(item.amount)}</Text>
        </View>
      ))}

      <View style={m.totals} wrap={false}>
        <View style={m.sumRow}>
          <Text style={m.sumLabel}>Subtotal</Text>
          <Text style={m.sumValue}>{fmt(totals.subtotal)}</Text>
        </View>
        {invoice.tax_rate > 0 ? (
          <View style={m.sumRow}>
            <Text style={m.sumLabel}>Tax ({rate(invoice.tax_rate)})</Text>
            <Text style={m.sumValue}>{fmt(totals.tax)}</Text>
          </View>
        ) : null}
        {invoice.shipping_fee > 0 ? (
          <View style={m.sumRow}>
            <Text style={m.sumLabel}>Shipping</Text>
            <Text style={m.sumValue}>{fmt(invoice.shipping_fee)}</Text>
          </View>
        ) : null}
        {invoice.other_fee > 0 ? (
          <View style={m.sumRow}>
            <Text style={m.sumLabel}>Other fees</Text>
            <Text style={m.sumValue}>{fmt(invoice.other_fee)}</Text>
          </View>
        ) : null}
        <View style={m.totalBar}>
          <Text style={m.totalText}>Total</Text>
          <Text style={m.totalText}>{fmt(totals.total)}</Text>
        </View>
      </View>

      {extras.map(([label, text]) => (
        <View key={label} style={m.extra} wrap={false}>
          <Text style={m.extraLabel}>{label}</Text>
          <Text style={m.td}>{text}</Text>
        </View>
      ))}

      <Text style={m.thanks}>Thank you!</Text>

      <View style={m.bottom} wrap={false}>
        <View style={{ maxWidth: 260 }}>
          {payment.length > 0 || invoice.due_date ? (
            <>
              <Text style={m.partyLabel}>Payment Information</Text>
              {payment.map(([label, value]) => (
                <Text key={label} style={m.line}>
                  {label}: {value}
                </Text>
              ))}
              {invoice.due_date ? <Text style={m.line}>Pay by: {invoice.due_date}</Text> : null}
            </>
          ) : null}
        </View>
        <View style={[m.right, { maxWidth: 240 }]}>
          {senderName ? <Text style={m.senderName}>{senderName}</Text> : null}
          {from.business_name && from.name ? <Text style={m.line}>{from.name}</Text> : null}
          {from.address ? <Text style={m.line}>{from.address}</Text> : null}
          {from.email ? <Text style={m.line}>{from.email}</Text> : null}
          {from.phone ? <Text style={m.line}>{from.phone}</Text> : null}
        </View>
      </View>
    </Page>
  )
}

// ── Classic (green table) ───────────────────────────────────────────────────

const GREEN = '#0F6E56'

const c = StyleSheet.create({
  page: { paddingTop: 40, paddingBottom: 52, paddingHorizontal: 44, fontFamily: 'Helvetica', fontSize: 10, color: '#374151' },
  title: { fontFamily: 'Helvetica-Bold', fontSize: 22, textAlign: 'center', color: '#1f2937', marginBottom: 26 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 24 },
  senderName: { fontFamily: 'Helvetica-Bold', fontSize: 12, color: '#111827', marginBottom: 5 },
  line: { fontSize: 10, marginBottom: 4 },
  logo: { maxWidth: 130, maxHeight: 64, objectFit: 'contain' },
  label: { fontFamily: 'Helvetica-Bold', color: '#1f2937' },
  billedLabel: { fontFamily: 'Helvetica-Bold', fontSize: 10.5, color: '#1f2937', marginBottom: 7, marginTop: 20 },
  meta: { marginTop: 47, minWidth: 180 },
  subject: { fontFamily: 'Helvetica-Bold', fontSize: 11, color: '#111827', marginTop: 18 },
  table: { marginTop: 24 },
  thRow: { flexDirection: 'row', backgroundColor: GREEN },
  th: { color: '#ffffff', fontFamily: 'Helvetica-Bold', fontSize: 10, paddingVertical: 9, paddingHorizontal: 8, borderRight: '1 solid #ffffff' },
  tdRow: { flexDirection: 'row', borderBottom: '0.75 solid #4b5563' },
  td: { fontSize: 10, paddingVertical: 8, paddingHorizontal: 8 },
  cDesc: { flex: 2.4 },
  cQty: { flex: 1.3, textAlign: 'center' },
  cPrice: { flex: 1.5, textAlign: 'center' },
  cAmt: { flex: 1.5, textAlign: 'center', borderRightWidth: 0 },
  totals: { alignItems: 'flex-end', marginTop: 12 },
  sumRow: { flexDirection: 'row', paddingVertical: 5 },
  sumLabel: { width: 150, textAlign: 'right', fontFamily: 'Helvetica-Bold', color: '#1f2937', paddingRight: 14 },
  sumValue: { width: 110, textAlign: 'left', paddingLeft: 10 },
  totalBox: { flexDirection: 'row', backgroundColor: GREEN, marginTop: 6 },
  totalLabel: { width: 150, textAlign: 'right', color: '#ffffff', fontFamily: 'Helvetica-Bold', fontSize: 13, paddingVertical: 10, paddingRight: 14 },
  totalValue: { width: 110, color: '#ffffff', fontFamily: 'Helvetica-Bold', fontSize: 13, paddingVertical: 10, paddingLeft: 10, borderLeft: '1 solid #ffffff' },
  extra: { marginTop: 16, padding: 10, backgroundColor: '#f3f4f6' },
  extraLabel: { fontFamily: 'Helvetica-Bold', fontSize: 8.5, color: '#1f2937', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 },
})

function ClassicTemplate(props: Props) {
  const { invoice, items, from, client } = props
  const { totals, fmt, extras, payment, title, senderName } = prepare(props)
  const isProforma = invoice.title === 'proforma'

  return (
    <Page size="A4" style={c.page}>
      <Text style={c.title}>{title}</Text>

      <View style={c.row}>
        <View style={{ maxWidth: 300 }}>
          {senderName ? <Text style={c.senderName}>{senderName}</Text> : null}
          {from.business_name && from.name ? <Text style={c.line}>{from.name}</Text> : null}
          {from.address ? <Text style={c.line}>{from.address}</Text> : null}
          {from.email ? <Text style={c.line}>{from.email}</Text> : null}
          {from.phone ? <Text style={c.line}>{from.phone}</Text> : null}
          {invoice.po_number ? (
            <Text style={c.line}>
              <Text style={c.label}>PO number: </Text>
              {invoice.po_number}
            </Text>
          ) : null}
          {payment.map(([label, value]) => (
            <Text key={label} style={c.line}>
              <Text style={c.label}>{label}: </Text>
              {value}
            </Text>
          ))}
        </View>
        {from.logo ? (
          // eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image, not an HTML img
          <Image src={from.logo} style={c.logo} />
        ) : null}
      </View>

      <View style={c.row}>
        <View style={{ maxWidth: 280 }}>
          <Text style={c.billedLabel}>Billed to:</Text>
          <Text style={c.line}>{client.name}</Text>
          {client.company ? <Text style={c.line}>{client.company}</Text> : null}
          {client.address ? <Text style={c.line}>{client.address}</Text> : null}
          {client.phone ? <Text style={c.line}>{client.phone}</Text> : null}
          {client.email ? <Text style={c.line}>{client.email}</Text> : null}
        </View>
        <View style={c.meta}>
          <Text style={c.line}>
            <Text style={c.label}>Invoice #: </Text>
            {invoice.invoice_number}
          </Text>
          <Text style={c.line}>
            <Text style={c.label}>Invoice date: </Text>
            {invoice.issue_date}
          </Text>
          {invoice.due_date ? (
            <Text style={c.line}>
              <Text style={c.label}>Due date: </Text>
              {invoice.due_date}
            </Text>
          ) : null}
        </View>
      </View>

      {invoice.subject ? <Text style={c.subject}>{invoice.subject}</Text> : null}

      <View style={c.table}>
        <View style={c.thRow}>
          <Text style={[c.th, c.cDesc]}>Description</Text>
          <Text style={[c.th, c.cQty]}>Quantity/hours</Text>
          <Text style={[c.th, c.cPrice]}>Price per unit/hourly rate</Text>
          <Text style={[c.th, c.cAmt]}>Amount</Text>
        </View>
        {items.map((item, i) => (
          <View key={i} style={c.tdRow} wrap={false}>
            <Text style={[c.td, c.cDesc]}>{item.description}</Text>
            <Text style={[c.td, c.cQty]}>{qty(item.quantity)}</Text>
            <Text style={[c.td, c.cPrice]}>{fmt(item.unit_price)}</Text>
            <Text style={[c.td, c.cAmt]}>{fmt(item.amount)}</Text>
          </View>
        ))}
      </View>

      <View style={c.totals} wrap={false}>
        <View style={c.sumRow}>
          <Text style={c.sumLabel}>Subtotal</Text>
          <Text style={c.sumValue}>{fmt(totals.subtotal)}</Text>
        </View>
        {invoice.tax_rate > 0 ? (
          <View style={c.sumRow}>
            <Text style={c.sumLabel}>Sales tax ({rate(invoice.tax_rate)})</Text>
            <Text style={c.sumValue}>{fmt(totals.tax)}</Text>
          </View>
        ) : null}
        {invoice.shipping_fee > 0 ? (
          <View style={c.sumRow}>
            <Text style={c.sumLabel}>Shipping fees</Text>
            <Text style={c.sumValue}>{fmt(invoice.shipping_fee)}</Text>
          </View>
        ) : null}
        {invoice.other_fee > 0 ? (
          <View style={c.sumRow}>
            <Text style={c.sumLabel}>Other fees</Text>
            <Text style={c.sumValue}>{fmt(invoice.other_fee)}</Text>
          </View>
        ) : null}
        <View style={c.totalBox}>
          <Text style={c.totalLabel}>{isProforma ? 'ESTIMATED TOTAL' : 'TOTAL'}</Text>
          <Text style={c.totalValue}>{fmt(totals.total)}</Text>
        </View>
      </View>

      {extras.map(([label, text]) => (
        <View key={label} style={c.extra} wrap={false}>
          <Text style={c.extraLabel}>{label}</Text>
          <Text style={{ fontSize: 10 }}>{text}</Text>
        </View>
      ))}
    </Page>
  )
}

// ── Entry ───────────────────────────────────────────────────────────────────

export function InvoicePDF(props: Props) {
  return (
    <Document title={`${titleLabel(props.invoice.title)} ${props.invoice.invoice_number}`}>
      {props.invoice.template === 'classic' ? <ClassicTemplate {...props} /> : <MinimalTemplate {...props} />}
    </Document>
  )
}
