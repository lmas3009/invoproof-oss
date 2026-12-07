// Invoice math, shared by the form (live preview), the database layer (stored
// total), the detail page, and the PDF, so they can never disagree.

export interface TotalsInput {
  items: { quantity: number; unitPrice: number }[]
  taxRate: number // percent
  shippingFee: number
  otherFee: number
}

export interface Totals {
  subtotal: number
  tax: number
  total: number
}

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100

export function computeTotals({ items, taxRate, shippingFee, otherFee }: TotalsInput): Totals {
  const subtotal = round2(items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0))
  const tax = round2((subtotal * taxRate) / 100)
  const total = round2(subtotal + tax + shippingFee + otherFee)
  return { subtotal, tax, total }
}

export const TEMPLATES = [
  { value: 'minimal', label: 'Minimal', description: 'Black & white, elegant serif title' },
  { value: 'classic', label: 'Classic', description: 'Green header table and total box' },
] as const

export const TITLES = [
  { value: 'invoice', label: 'Invoice' },
  { value: 'proforma', label: 'Pro forma invoice' },
] as const

export function titleLabel(value: string): string {
  return TITLES.find((t) => t.value === value)?.label ?? 'Invoice'
}
