'use client'

import { useState, useTransition, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createInvoice, updateInvoice } from '@/app/actions/invoices'
import { computeTotals, TEMPLATES, TITLES } from '@/lib/totals'

function AutoResizeTextarea({
  value,
  onChange,
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { value: string }) {
  const ref = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = el.scrollHeight + 'px'
  }, [value])

  return (
    <textarea
      ref={ref}
      value={value}
      onChange={onChange}
      rows={1}
      className={`${className ?? ''} overflow-hidden`}
      {...props}
    />
  )
}

interface Client {
  id: string
  name: string
  company: string
}

interface LineItem {
  description: string
  quantity: number
  unitPrice: number
  isSimple: boolean
}

interface InitialData {
  clientId: string
  invoiceNumber: string
  subject: string
  issueDate: string
  dueDate: string
  currency: string
  notes: string
  termsAndConditions: string
  additionalInfo: string
  contactDetails: string
  template: string
  title: string
  poNumber: string
  taxRate: number
  shippingFee: number
  otherFee: number
}

interface Props {
  clients: Client[]
  defaultInvoiceNumber: string
  defaultCurrency?: string
  defaultTemplate?: string
  defaultTaxRate?: number
  invoiceId?: string
  initialData?: InitialData
  initialItems?: LineItem[]
}

const CURRENCIES = [
  { value: 'USD', label: 'USD', symbol: '$' },
  { value: 'INR', label: 'INR', symbol: '₹' },
]

// Number inputs keep their raw text so typing "1." or clearing the field works.
const toNumber = (raw: string) => {
  const n = parseFloat(raw)
  return Number.isFinite(n) && n > 0 ? n : 0
}
const fromNumber = (n: number | undefined) => (n ? String(n) : '')

export function NewInvoiceForm({
  clients,
  defaultInvoiceNumber,
  defaultCurrency,
  defaultTemplate,
  defaultTaxRate,
  invoiceId,
  initialData,
  initialItems,
}: Props) {
  const router = useRouter()
  const isEdit = !!invoiceId
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [items, setItems] = useState<LineItem[]>(
    initialItems ?? [{ description: '', quantity: 1, unitPrice: 0, isSimple: false }]
  )
  const [currency, setCurrency] = useState(initialData?.currency ?? defaultCurrency ?? 'USD')
  const [showNotes, setShowNotes] = useState(!!initialData?.notes)
  const [showTerms, setShowTerms] = useState(!!initialData?.termsAndConditions)
  const [showAdditionalInfo, setShowAdditionalInfo] = useState(!!initialData?.additionalInfo)
  const [showContactDetails, setShowContactDetails] = useState(!!initialData?.contactDetails)
  const [template, setTemplate] = useState(initialData?.template ?? defaultTemplate ?? 'minimal')
  const [title, setTitle] = useState(initialData?.title ?? 'invoice')
  const [taxRate, setTaxRate] = useState(fromNumber(initialData ? initialData.taxRate : defaultTaxRate))
  const [shippingFee, setShippingFee] = useState(fromNumber(initialData?.shippingFee))
  const [otherFee, setOtherFee] = useState(fromNumber(initialData?.otherFee))

  const today = new Date().toISOString().split('T')[0]
  const totals = computeTotals({
    items,
    taxRate: toNumber(taxRate),
    shippingFee: toNumber(shippingFee),
    otherFee: toNumber(otherFee),
  })
  const currencySymbol = CURRENCIES.find((c) => c.value === currency)?.symbol ?? '$'

  function addItem() {
    setItems((prev) => [...prev, { description: '', quantity: 1, unitPrice: 0, isSimple: false }])
  }

  function toggleSimple(index: number) {
    setItems((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, isSimple: !item.isSimple, quantity: 1 } : item
      )
    )
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  function updateItem(index: number, field: keyof LineItem, raw: string) {
    setItems((prev) =>
      prev.map((item, i) =>
        i === index
          ? { ...item, [field]: field === 'description' ? raw : parseFloat(raw) || 0 }
          : item
      )
    )
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const fd = new FormData(e.currentTarget)

    const clientId = fd.get('clientId') as string
    const invoiceNumber = (fd.get('invoiceNumber') as string).trim()
    const issueDate = fd.get('issueDate') as string
    const dueDate = (fd.get('dueDate') as string) || undefined
    const notes = (fd.get('notes') as string) || undefined
    const termsAndConditions = (fd.get('termsAndConditions') as string) || undefined
    const additionalInfo = (fd.get('additionalInfo') as string) || undefined
    const subject = (fd.get('subject') as string) || undefined
    const contactDetails = (fd.get('contactDetails') as string) || undefined
    const poNumber = (fd.get('poNumber') as string) || undefined
    if (toNumber(taxRate) > 100) return setError('Tax rate must be between 0 and 100%.')

    if (!clientId) return setError('Please select a client.')
    if (!invoiceNumber) return setError('Invoice number is required.')
    if (items.length === 0) return setError('Add at least one line item.')
    if (items.some((item) => !item.description.trim()))
      return setError('All line items must have a description.')

    startTransition(async () => {
      const payload = {
        clientId, invoiceNumber, subject, issueDate, dueDate, currency, notes, termsAndConditions,
        additionalInfo, contactDetails, poNumber, template, title,
        taxRate: toNumber(taxRate), shippingFee: toNumber(shippingFee), otherFee: toNumber(otherFee),
        items,
      }
      const result = isEdit
        ? await updateInvoice(invoiceId!, payload)
        : await createInvoice(payload)
      if ('error' in result) {
        setError(result.error)
      } else {
        router.push(`/invoices/${result.id}`)
        router.refresh()
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="p-4 sm:p-8 max-w-3xl">
      <div className="mb-8">
        <Link
          href={isEdit ? `/invoices/${invoiceId}` : '/invoices'}
          className="text-sm text-gray-500 hover:text-gray-700 inline-block mb-6"
        >
          {isEdit ? '← Invoice' : '← Invoices'}
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">{isEdit ? 'Edit invoice' : 'New invoice'}</h1>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {/* Layout */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6 space-y-5">
        <h2 className="text-sm font-semibold text-gray-700">PDF layout</h2>
        <div>
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-2">Template</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TEMPLATES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setTemplate(t.value)}
                aria-pressed={template === t.value}
                className={`text-left rounded-lg border px-4 py-3 transition-colors ${
                  template === t.value ? 'border-brand ring-2 ring-brand/30 bg-brand-hover' : 'border-gray-300 hover:bg-gray-50'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`inline-block w-6 h-4 rounded-sm ${t.value === 'classic' ? 'bg-brand' : 'bg-gray-900'}`}
                    aria-hidden
                  />
                  <span className="text-sm font-semibold text-gray-900">{t.label}</span>
                </span>
                <span className="block text-xs text-gray-500 mt-1">{t.description}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-2">Title</p>
          <div className="flex flex-wrap gap-2">
            {TITLES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setTitle(t.value)}
                aria-pressed={title === t.value}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                  title === t.value ? 'bg-brand text-white border-brand' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Invoice details */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6 space-y-5">
        <h2 className="text-sm font-semibold text-gray-700">Invoice details</h2>

        <div>
          <label
            htmlFor="clientId"
            className="block text-xs text-gray-500 font-medium uppercase tracking-wide mb-1.5"
          >
            Client
          </label>
          {clients.length === 0 ? (
            <p className="text-sm text-gray-500">
              No clients yet.{' '}
              <Link href="/clients/new" className="text-brand hover:underline">
                Add a client first.
              </Link>
            </p>
          ) : (
            <select
              name="clientId"
              id="clientId"
              required
              defaultValue={initialData?.clientId ?? ''}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand"
            >
              <option value="">Select a client…</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                  {c.company ? ` — ${c.company}` : ''}
                </option>
              ))}
            </select>
          )}
        </div>

        <div>
          <label
            htmlFor="subject"
            className="block text-xs text-gray-500 font-medium uppercase tracking-wide mb-1.5"
          >
            Subject{' '}
            <span className="normal-case font-normal text-gray-400">(what this invoice is for)</span>
          </label>
          <input
            type="text"
            id="subject"
            name="subject"
            placeholder="e.g. Website redesign, Logo design, Phase 1 development…"
            defaultValue={initialData?.subject ?? ''}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="invoiceNumber"
              className="block text-xs text-gray-500 font-medium uppercase tracking-wide mb-1.5"
            >
              Invoice number
            </label>
            <input
              type="text"
              id="invoiceNumber"
              name="invoiceNumber"
              required
              defaultValue={initialData?.invoiceNumber ?? defaultInvoiceNumber}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>
          <div>
            <label
              htmlFor="issueDate"
              className="block text-xs text-gray-500 font-medium uppercase tracking-wide mb-1.5"
            >
              Issue date
            </label>
            <input
              type="date"
              id="issueDate"
              name="issueDate"
              required
              defaultValue={initialData?.issueDate ?? today}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>
          <div>
            <label
              htmlFor="dueDate"
              className="block text-xs text-gray-500 font-medium uppercase tracking-wide mb-1.5"
            >
              Due date{' '}
              <span className="normal-case font-normal text-gray-400">(optional)</span>
            </label>
            <input
              type="date"
              id="dueDate"
              name="dueDate"
              defaultValue={initialData?.dueDate ?? ''}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="poNumber"
            className="block text-xs text-gray-500 font-medium uppercase tracking-wide mb-1.5"
          >
            PO number{' '}
            <span className="normal-case font-normal text-gray-400">(optional, your client&apos;s purchase order)</span>
          </label>
          <input
            type="text"
            id="poNumber"
            name="poNumber"
            maxLength={64}
            defaultValue={initialData?.poNumber ?? ''}
            className="w-full sm:w-1/2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand"
          />
        </div>

        {/* Currency */}
        <div>
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-2">
            Currency
          </p>
          <div className="flex gap-2">
            {CURRENCIES.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setCurrency(opt.value)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                  currency === opt.value
                    ? 'bg-brand text-white border-brand'
                    : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                }`}
              >
                {opt.symbol} {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Line items */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Line items</h2>

        <div className="space-y-4">
          {items.map((item, index) => (
            <div key={index} className="grid grid-cols-12 gap-2 items-start">
              {/* Description */}
              <div className={item.isSimple ? 'col-span-7' : 'col-span-6'}>
                {index === 0 && (
                  <p className="text-xs text-gray-400 uppercase font-medium tracking-wide mb-1.5">
                    Description
                  </p>
                )}
                <div className="relative">
                  <AutoResizeTextarea
                    value={item.description}
                    onChange={(e) => updateItem(index, 'description', e.target.value)}
                    placeholder="Service or product description"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand resize-none"
                  />
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="absolute top-1.5 right-1.5 w-5 h-5 flex items-center justify-center rounded text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors text-base leading-none"
                    >
                      ×
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => toggleSimple(index)}
                  className="mt-1 text-xs text-gray-400 hover:text-brand transition-colors"
                >
                  {item.isSimple ? '+ Add qty & unit price' : 'Skip qty & price →'}
                </button>
              </div>

              {/* Qty + Unit price OR direct Amount */}
              {item.isSimple ? (
                <div className="col-span-5">
                  {index === 0 && (
                    <p className="text-xs text-gray-400 uppercase font-medium tracking-wide mb-1.5">
                      Amount ({currencySymbol})
                    </p>
                  )}
                  <input
                    type="number"
                    value={item.unitPrice}
                    min={0}
                    step={0.01}
                    onChange={(e) => updateItem(index, 'unitPrice', e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand"
                  />
                </div>
              ) : (
                <>
                  <div className="col-span-2">
                    {index === 0 && (
                      <p className="text-xs text-gray-400 uppercase font-medium tracking-wide mb-1.5">
                        Qty
                      </p>
                    )}
                    <input
                      type="number"
                      value={item.quantity}
                      min={0.01}
                      step={0.01}
                      onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand"
                    />
                  </div>
                  <div className="col-span-4">
                    {index === 0 && (
                      <p className="text-xs text-gray-400 uppercase font-medium tracking-wide mb-1.5">
                        Unit price ({currencySymbol})
                      </p>
                    )}
                    <input
                      type="number"
                      value={item.unitPrice}
                      min={0}
                      step={0.01}
                      onChange={(e) => updateItem(index, 'unitPrice', e.target.value)}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand"
                    />
                  </div>
                </>
              )}
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addItem}
          className="mt-4 text-sm text-brand hover:text-brand-dark font-medium"
        >
          + Add line item
        </button>

        <div className="mt-6 pt-5 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="grid grid-cols-3 gap-3 content-start">
            {[
              { id: 'taxRate', label: 'Tax %', value: taxRate, set: setTaxRate, max: 100 },
              { id: 'shippingFee', label: `Shipping (${currencySymbol})`, value: shippingFee, set: setShippingFee },
              { id: 'otherFee', label: `Other fees (${currencySymbol})`, value: otherFee, set: setOtherFee },
            ].map((f) => (
              <div key={f.id}>
                <label htmlFor={f.id} className="block text-xs text-gray-400 uppercase font-medium tracking-wide mb-1.5">
                  {f.label}
                </label>
                <input
                  id={f.id}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={f.max}
                  step={0.01}
                  placeholder="0"
                  value={f.value}
                  onChange={(e) => f.set(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand"
                />
              </div>
            ))}
          </div>

          <dl className="text-sm space-y-1.5 sm:pl-6">
            <div className="flex justify-between">
              <dt className="text-gray-500">Subtotal</dt>
              <dd className="text-gray-900">{currencySymbol}{totals.subtotal.toFixed(2)}</dd>
            </div>
            {toNumber(taxRate) > 0 && (
              <div className="flex justify-between">
                <dt className="text-gray-500">Tax ({toNumber(taxRate)}%)</dt>
                <dd className="text-gray-900">{currencySymbol}{totals.tax.toFixed(2)}</dd>
              </div>
            )}
            {toNumber(shippingFee) > 0 && (
              <div className="flex justify-between">
                <dt className="text-gray-500">Shipping</dt>
                <dd className="text-gray-900">{currencySymbol}{toNumber(shippingFee).toFixed(2)}</dd>
              </div>
            )}
            {toNumber(otherFee) > 0 && (
              <div className="flex justify-between">
                <dt className="text-gray-500">Other fees</dt>
                <dd className="text-gray-900">{currencySymbol}{toNumber(otherFee).toFixed(2)}</dd>
              </div>
            )}
            <div className="flex justify-between pt-2 mt-1 border-t border-gray-100">
              <dt className="font-semibold text-gray-700">Total</dt>
              <dd className="font-bold text-gray-900">{currencySymbol}{totals.total.toFixed(2)}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Optional section toggle buttons */}
      <div className="flex flex-wrap gap-2 mb-4">
        {!showNotes && (
          <button
            type="button"
            onClick={() => setShowNotes(true)}
            className="text-xs px-3 py-1.5 rounded-lg border border-dashed border-gray-300 text-gray-500 hover:border-brand hover:text-brand transition-colors"
          >
            + Add notes
          </button>
        )}
        {!showTerms && (
          <button
            type="button"
            onClick={() => setShowTerms(true)}
            className="text-xs px-3 py-1.5 rounded-lg border border-dashed border-gray-300 text-gray-500 hover:border-brand hover:text-brand transition-colors"
          >
            + Add terms &amp; conditions
          </button>
        )}
        {!showAdditionalInfo && (
          <button
            type="button"
            onClick={() => setShowAdditionalInfo(true)}
            className="text-xs px-3 py-1.5 rounded-lg border border-dashed border-gray-300 text-gray-500 hover:border-brand hover:text-brand transition-colors"
          >
            + Add additional info
          </button>
        )}
        {!showContactDetails && (
          <button
            type="button"
            onClick={() => setShowContactDetails(true)}
            className="text-xs px-3 py-1.5 rounded-lg border border-dashed border-gray-300 text-gray-500 hover:border-brand hover:text-brand transition-colors"
          >
            + Add contact details
          </button>
        )}
      </div>

      {/* Notes */}
      {showNotes && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
          <div className="flex items-center justify-between mb-3">
            <label
              htmlFor="notes"
              className="text-xs text-gray-500 font-medium uppercase tracking-wide"
            >
              Notes
            </label>
            <button
              type="button"
              onClick={() => setShowNotes(false)}
              className="text-gray-400 hover:text-gray-600 text-lg leading-none transition-colors"
            >
              ✕
            </button>
          </div>
          <textarea
            id="notes"
            name="notes"
            rows={3}
            defaultValue={initialData?.notes ?? ''}
            placeholder="Payment terms, bank details, or any other notes…"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand resize-none"
          />
        </div>
      )}

      {/* Terms & Conditions */}
      {showTerms && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
          <div className="flex items-center justify-between mb-3">
            <label
              htmlFor="termsAndConditions"
              className="text-xs text-gray-500 font-medium uppercase tracking-wide"
            >
              Terms &amp; Conditions
            </label>
            <button
              type="button"
              onClick={() => setShowTerms(false)}
              className="text-gray-400 hover:text-gray-600 text-lg leading-none transition-colors"
            >
              ✕
            </button>
          </div>
          <textarea
            id="termsAndConditions"
            name="termsAndConditions"
            rows={4}
            defaultValue={initialData?.termsAndConditions ?? ''}
            placeholder="e.g. Payment is due within 30 days. Late payments are subject to a 2% monthly interest charge…"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand resize-none"
          />
        </div>
      )}

      {/* Additional Info */}
      {showAdditionalInfo && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
          <div className="flex items-center justify-between mb-3">
            <label
              htmlFor="additionalInfo"
              className="text-xs text-gray-500 font-medium uppercase tracking-wide"
            >
              Additional Information
            </label>
            <button
              type="button"
              onClick={() => setShowAdditionalInfo(false)}
              className="text-gray-400 hover:text-gray-600 text-lg leading-none transition-colors"
            >
              ✕
            </button>
          </div>
          <textarea
            id="additionalInfo"
            name="additionalInfo"
            rows={3}
            defaultValue={initialData?.additionalInfo ?? ''}
            placeholder="Any other relevant information for this invoice…"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand resize-none"
          />
        </div>
      )}

      {/* Contact Details */}
      {showContactDetails && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
          <div className="flex items-center justify-between mb-3">
            <label
              htmlFor="contactDetails"
              className="text-xs text-gray-500 font-medium uppercase tracking-wide"
            >
              Contact Details
            </label>
            <button
              type="button"
              onClick={() => setShowContactDetails(false)}
              className="text-gray-400 hover:text-gray-600 text-lg leading-none transition-colors"
            >
              ✕
            </button>
          </div>
          <textarea
            id="contactDetails"
            name="contactDetails"
            rows={3}
            defaultValue={initialData?.contactDetails ?? ''}
            placeholder="Phone number, website, address, or other contact information…"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand resize-none"
          />
        </div>
      )}

      <div className="flex gap-3 justify-end mt-4">
        <Link
          href={isEdit ? `/invoices/${invoiceId}` : '/invoices'}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isPending || clients.length === 0}
          className="px-6 py-2 bg-brand text-white rounded-lg text-sm font-semibold hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isPending ? (isEdit ? 'Saving…' : 'Creating…') : (isEdit ? 'Save changes' : 'Create invoice')}
        </button>
      </div>
    </form>
  )
}
