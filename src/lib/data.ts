// Typed queries over the local SQLite database. Server-only.
//
// Rows from node:sqlite have a null prototype; `plain()` copies them into
// ordinary objects so they can be passed from server to client components.

import { randomUUID } from 'node:crypto'
import { getDb, transaction } from './db'
import { computeTotals } from './totals'

export interface Settings {
  name: string
  business_name: string
  email: string
  phone: string
  address: string
  default_currency: string
  logo: string
  bank_name: string
  account_name: string
  account_number: string
  swift_bic: string
  routing_code: string
  default_template: string
  default_tax_rate: number
}

const SETTINGS_COLUMNS = [
  'name', 'business_name', 'email', 'phone', 'address', 'default_currency', 'logo', 'bank_name',
  'account_name', 'account_number', 'swift_bic', 'routing_code', 'default_template', 'default_tax_rate',
] as const satisfies readonly (keyof Settings)[]

export interface Client {
  id: string
  name: string
  company: string
  email: string
  phone: string
  address: string
}

export interface InvoiceItem {
  description: string
  quantity: number
  unit_price: number
  amount: number
}

export interface Invoice {
  id: string
  client_id: string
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
  total_amount: number
  created_at: string
  updated_at: string
}

export interface InvoiceListRow {
  id: string
  invoice_number: string
  subject: string | null
  issue_date: string
  currency: string
  total_amount: number
  client_name: string
}

export interface InvoiceInput {
  clientId: string
  invoiceNumber: string
  subject: string | null
  issueDate: string
  dueDate: string | null
  currency: string
  notes: string | null
  termsAndConditions: string | null
  additionalInfo: string | null
  contactDetails: string | null
  template: string
  title: string
  poNumber: string | null
  taxRate: number
  shippingFee: number
  otherFee: number
  items: { description: string; quantity: number; unitPrice: number }[]
}

function plain<T>(row: unknown): T {
  return { ...(row as object) } as T
}

// ── Settings ────────────────────────────────────────────────────────────────

export function getSettings(): Settings {
  const row = getDb().prepare(`select ${SETTINGS_COLUMNS.join(', ')} from settings where id = 1`).get()
  return plain<Settings>(row)
}

export function updateSettings(s: Settings): void {
  getDb()
    .prepare(`update settings set ${SETTINGS_COLUMNS.map((c) => `${c} = ?`).join(', ')} where id = 1`)
    .run(...SETTINGS_COLUMNS.map((c) => s[c]))
}

// ── Clients ─────────────────────────────────────────────────────────────────

export function listClients(): Client[] {
  return getDb()
    .prepare('select id, name, company, email, phone, address from clients order by name collate nocase')
    .all()
    .map((r) => plain<Client>(r))
}

export function getClient(id: string): Client | null {
  const row = getDb().prepare('select id, name, company, email, phone, address from clients where id = ?').get(id)
  return row ? plain<Client>(row) : null
}

export function createClient(c: Omit<Client, 'id'>): string {
  const id = randomUUID()
  getDb()
    .prepare('insert into clients (id, name, company, email, phone, address) values (?, ?, ?, ?, ?, ?)')
    .run(id, c.name, c.company, c.email, c.phone, c.address)
  return id
}

export function updateClient(id: string, c: Omit<Client, 'id'>): boolean {
  const result = getDb()
    .prepare('update clients set name = ?, company = ?, email = ?, phone = ?, address = ? where id = ?')
    .run(c.name, c.company, c.email, c.phone, c.address, id)
  return Number(result.changes) > 0
}

export function countInvoicesForClient(id: string): number {
  const row = getDb().prepare('select count(*) as n from invoices where client_id = ?').get(id) as { n: number }
  return Number(row.n)
}

export function deleteClient(id: string): void {
  getDb().prepare('delete from clients where id = ?').run(id)
}

// ── Invoices ────────────────────────────────────────────────────────────────

export function listInvoices(): InvoiceListRow[] {
  return getDb()
    .prepare(
      `select i.id, i.invoice_number, i.subject, i.issue_date, i.currency, i.total_amount, c.name as client_name
       from invoices i join clients c on c.id = i.client_id
       order by i.created_at desc, i.rowid desc`
    )
    .all()
    .map((r) => plain<InvoiceListRow>(r))
}

export function getInvoice(id: string): { invoice: Invoice; items: InvoiceItem[]; client: Client } | null {
  const db = getDb()
  const row = db.prepare('select * from invoices where id = ?').get(id)
  if (!row) return null
  const invoice = plain<Invoice>(row)
  const items = db
    .prepare('select description, quantity, unit_price, amount from invoice_items where invoice_id = ? order by position')
    .all(id)
    .map((r) => plain<InvoiceItem>(r))
  const client = getClient(invoice.client_id)
  if (!client) return null
  return { invoice, items, client }
}

/** Suggests the next number in the INV-<year>-<nnn> sequence. */
export function nextInvoiceNumber(): string {
  const year = new Date().getFullYear()
  const prefix = `INV-${year}-`
  const rows = getDb()
    .prepare('select invoice_number from invoices where invoice_number like ?')
    .all(`${prefix}%`) as { invoice_number: string }[]
  const max = rows.reduce((m, r) => {
    const n = parseInt(r.invoice_number.slice(prefix.length), 10)
    return Number.isFinite(n) && n > m ? n : m
  }, 0)
  return `${prefix}${String(max + 1).padStart(3, '0')}`
}

function writeItems(db: ReturnType<typeof getDb>, invoiceId: string, items: InvoiceInput['items']) {
  const insert = db.prepare(
    'insert into invoice_items (invoice_id, position, description, quantity, unit_price, amount) values (?, ?, ?, ?, ?, ?)'
  )
  items.forEach((item, i) => {
    insert.run(invoiceId, i, item.description, item.quantity, item.unitPrice, item.quantity * item.unitPrice)
  })
}

function total(d: InvoiceInput): number {
  return computeTotals(d).total
}

export function createInvoice(d: InvoiceInput): string {
  const id = randomUUID()
  transaction((db) => {
    db.prepare(
      `insert into invoices (id, client_id, invoice_number, subject, issue_date, due_date, currency, notes,
         terms_and_conditions, additional_info, contact_details, template, title, po_number, tax_rate,
         shipping_fee, other_fee, total_amount)
       values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id, d.clientId, d.invoiceNumber, d.subject, d.issueDate, d.dueDate, d.currency, d.notes,
      d.termsAndConditions, d.additionalInfo, d.contactDetails, d.template, d.title, d.poNumber, d.taxRate,
      d.shippingFee, d.otherFee, total(d)
    )
    writeItems(db, id, d.items)
  })
  return id
}

export function updateInvoice(id: string, d: InvoiceInput): boolean {
  return transaction((db) => {
    const result = db
      .prepare(
        `update invoices set client_id = ?, invoice_number = ?, subject = ?, issue_date = ?, due_date = ?,
           currency = ?, notes = ?, terms_and_conditions = ?, additional_info = ?, contact_details = ?,
           template = ?, title = ?, po_number = ?, tax_rate = ?, shipping_fee = ?, other_fee = ?,
           total_amount = ?, updated_at = datetime('now')
         where id = ?`
      )
      .run(
        d.clientId, d.invoiceNumber, d.subject, d.issueDate, d.dueDate, d.currency, d.notes,
        d.termsAndConditions, d.additionalInfo, d.contactDetails, d.template, d.title, d.poNumber,
        d.taxRate, d.shippingFee, d.otherFee, total(d), id
      )
    if (Number(result.changes) === 0) return false
    db.prepare('delete from invoice_items where invoice_id = ?').run(id)
    writeItems(db, id, d.items)
    return true
  })
}

export function deleteInvoice(id: string): void {
  getDb().prepare('delete from invoices where id = ?').run(id)
}
