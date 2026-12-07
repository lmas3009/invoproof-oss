'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import {
  createInvoice as dbCreateInvoice,
  updateInvoice as dbUpdateInvoice,
  deleteInvoice as dbDeleteInvoice,
  getClient,
  type InvoiceInput,
} from '@/lib/data'
import { CURRENCIES, TEMPLATE_VALUES, TITLE_VALUES, str, optStr, isDate, num, oneOf } from './validate'

const MAX_ITEMS = 200

type Result = { id: string } | { error: string }

function parseInvoice(data: unknown): InvoiceInput | { error: string } {
  if (!data || typeof data !== 'object') return { error: 'Invalid request' }
  const d = data as Record<string, unknown>

  const clientId = str(d.clientId, 64)
  const invoiceNumber = str(d.invoiceNumber, 64)
  const issueDate = str(d.issueDate, 10)
  const dueDate = optStr(d.dueDate, 10)
  const currency = str(d.currency, 3)

  if (!clientId || !getClient(clientId)) return { error: 'Please select a client.' }
  if (!invoiceNumber) return { error: 'Invoice number is required.' }
  if (!isDate(issueDate)) return { error: 'Issue date is invalid.' }
  if (dueDate && !isDate(dueDate)) return { error: 'Due date is invalid.' }
  if (!(CURRENCIES as readonly string[]).includes(currency)) return { error: 'Unsupported currency.' }

  const template = oneOf(d.template, TEMPLATE_VALUES)
  const title = oneOf(d.title, TITLE_VALUES)
  if (!template) return { error: 'Unknown template.' }
  if (!title) return { error: 'Unknown invoice title.' }
  const taxRate = num(d.taxRate ?? 0, 0, 100)
  const shippingFee = num(d.shippingFee ?? 0, 0, 1e12)
  const otherFee = num(d.otherFee ?? 0, 0, 1e12)
  if (taxRate === null) return { error: 'Tax rate must be between 0 and 100%.' }
  if (shippingFee === null || otherFee === null) return { error: 'Fees must be 0 or more.' }

  if (!Array.isArray(d.items) || d.items.length === 0) return { error: 'Add at least one line item.' }
  if (d.items.length > MAX_ITEMS) return { error: `At most ${MAX_ITEMS} line items.` }

  const items: InvoiceInput['items'] = []
  for (const raw of d.items) {
    const item = (raw ?? {}) as Record<string, unknown>
    const description = str(item.description, 2000)
    const quantity = Number(item.quantity)
    const unitPrice = Number(item.unitPrice)
    if (!description) return { error: 'All line items must have a description.' }
    if (!Number.isFinite(quantity) || quantity <= 0) return { error: 'Quantities must be greater than 0.' }
    if (!Number.isFinite(unitPrice) || unitPrice < 0) return { error: 'Prices cannot be negative.' }
    items.push({ description, quantity, unitPrice })
  }

  return {
    clientId,
    invoiceNumber,
    subject: optStr(d.subject, 200),
    issueDate,
    dueDate,
    currency,
    notes: optStr(d.notes, 5000),
    termsAndConditions: optStr(d.termsAndConditions, 5000),
    additionalInfo: optStr(d.additionalInfo, 5000),
    contactDetails: optStr(d.contactDetails, 5000),
    template,
    title,
    poNumber: optStr(d.poNumber, 64),
    taxRate,
    shippingFee,
    otherFee,
    items,
  }
}

export async function createInvoice(data: unknown): Promise<Result> {
  const parsed = parseInvoice(data)
  if ('error' in parsed) return parsed
  const id = dbCreateInvoice(parsed)
  revalidatePath('/invoices')
  return { id }
}

export async function updateInvoice(invoiceId: string, data: unknown): Promise<Result> {
  const parsed = parseInvoice(data)
  if ('error' in parsed) return parsed
  const id = str(invoiceId, 64)
  if (!dbUpdateInvoice(id, parsed)) return { error: 'Invoice not found.' }
  revalidatePath('/invoices')
  revalidatePath(`/invoices/${id}`)
  return { id }
}

export async function deleteInvoice(invoiceId: string): Promise<{ error: string } | never> {
  dbDeleteInvoice(str(invoiceId, 64))
  revalidatePath('/invoices')
  redirect('/invoices')
}
