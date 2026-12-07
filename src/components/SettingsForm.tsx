'use client'

import { useState, useTransition } from 'react'
import { updateSettings } from '@/app/actions/settings'
import type { Settings } from '@/lib/data'
import { TEMPLATES } from '@/lib/totals'

interface Props {
  initial: Settings
}

const MAX_LOGO_KB = 300

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand'
const labelClass = 'block text-xs text-gray-500 font-medium uppercase tracking-wide mb-1.5'
const sectionClass = 'bg-white rounded-xl border border-gray-200 p-6 space-y-5'

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export function SettingsForm({ initial }: Props) {
  const [isPending, startTransition] = useTransition()
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currency, setCurrency] = useState(initial.default_currency)
  const [template, setTemplate] = useState(initial.default_template)
  const [logo, setLogo] = useState(initial.logo)
  const [logoError, setLogoError] = useState<string | null>(null)

  async function handleLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    setLogoError(null)
    if (!file) return
    if (file.type !== 'image/png' && file.type !== 'image/jpeg') {
      return setLogoError('Use a PNG or JPEG image.')
    }
    if (file.size > MAX_LOGO_KB * 1024) {
      return setLogoError(`Logo must be under ${MAX_LOGO_KB} KB.`)
    }
    setLogo(await readAsDataUrl(file))
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSaved(false)
    const fd = new FormData(e.currentTarget)
    const field = (name: string) => fd.get(name)
    startTransition(async () => {
      const result = await updateSettings({
        name: field('name'),
        business_name: field('business_name'),
        email: field('email'),
        phone: field('phone'),
        address: field('address'),
        default_currency: currency,
        logo,
        bank_name: field('bank_name'),
        account_name: field('account_name'),
        account_number: field('account_number'),
        swift_bic: field('swift_bic'),
        routing_code: field('routing_code'),
        default_template: template,
        default_tax_rate: field('default_tax_rate') || 0,
      })
      if ('error' in result) {
        setError(result.error)
      } else {
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Your details */}
      <section className={sectionClass}>
        <div>
          <h2 className="text-sm font-semibold text-gray-900">Your details</h2>
          <p className="text-xs text-gray-500 mt-0.5">Shown as the sender on every invoice PDF.</p>
        </div>

        <div>
          <p className={labelClass}>Logo</p>
          <div className="flex items-center gap-4">
            <div className="w-24 h-16 rounded-lg border border-dashed border-gray-300 flex items-center justify-center bg-gray-50 overflow-hidden">
              {logo ? (
                // eslint-disable-next-line @next/next/no-img-element -- local data URL preview
                <img src={logo} alt="Your logo" className="max-w-full max-h-full object-contain" />
              ) : (
                <span className="text-xs text-gray-400">No logo</span>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="cursor-pointer text-sm font-medium text-brand hover:text-brand-dark">
                {logo ? 'Replace…' : 'Upload…'}
                <input type="file" accept="image/png,image/jpeg" onChange={handleLogo} className="sr-only" />
              </label>
              {logo && (
                <button type="button" onClick={() => setLogo('')} className="text-left text-sm text-gray-500 hover:text-red-600">
                  Remove
                </button>
              )}
              <p className="text-xs text-gray-400">PNG or JPEG, up to {MAX_LOGO_KB} KB.</p>
            </div>
          </div>
          {logoError && <p className="text-xs text-red-600 mt-2">{logoError}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="name" className={labelClass}>Your name</label>
            <input id="name" name="name" defaultValue={initial.name} placeholder="Alex Johnson" className={inputClass} />
          </div>
          <div>
            <label htmlFor="business_name" className={labelClass}>Business name</label>
            <input id="business_name" name="business_name" defaultValue={initial.business_name} placeholder="Johnson Design Studio" className={inputClass} />
          </div>
          <div>
            <label htmlFor="email" className={labelClass}>Email</label>
            <input id="email" name="email" type="email" defaultValue={initial.email} placeholder="alex@example.com" className={inputClass} />
          </div>
          <div>
            <label htmlFor="phone" className={labelClass}>Phone</label>
            <input id="phone" name="phone" defaultValue={initial.phone} placeholder="+1 555 0100" className={inputClass} />
          </div>
        </div>

        <div>
          <label htmlFor="address" className={labelClass}>Address</label>
          <textarea id="address" name="address" rows={3} defaultValue={initial.address} placeholder={'123 Main St\nSpringfield'} className={`${inputClass} resize-none`} />
        </div>
      </section>

      {/* Payment information */}
      <section className={sectionClass}>
        <div>
          <h2 className="text-sm font-semibold text-gray-900">Payment information</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Printed on the PDF so clients know where to pay. Leave blank to hide. Stored only on this computer.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="bank_name" className={labelClass}>Bank</label>
            <input id="bank_name" name="bank_name" defaultValue={initial.bank_name} placeholder="First National Bank" className={inputClass} />
          </div>
          <div>
            <label htmlFor="account_name" className={labelClass}>Account name</label>
            <input id="account_name" name="account_name" defaultValue={initial.account_name} placeholder="Alex Johnson" className={inputClass} />
          </div>
          <div>
            <label htmlFor="account_number" className={labelClass}>Account number</label>
            <input id="account_number" name="account_number" defaultValue={initial.account_number} className={inputClass} />
          </div>
          <div>
            <label htmlFor="swift_bic" className={labelClass}>SWIFT / BIC</label>
            <input id="swift_bic" name="swift_bic" defaultValue={initial.swift_bic} className={inputClass} />
          </div>
          <div>
            <label htmlFor="routing_code" className={labelClass}>IFSC / routing / sort code</label>
            <input id="routing_code" name="routing_code" defaultValue={initial.routing_code} className={inputClass} />
          </div>
        </div>
      </section>

      {/* Defaults */}
      <section className={sectionClass}>
        <div>
          <h2 className="text-sm font-semibold text-gray-900">Defaults for new invoices</h2>
          <p className="text-xs text-gray-500 mt-0.5">Each invoice can still change these.</p>
        </div>

        <div>
          <p className={labelClass}>Currency</p>
          <div className="flex gap-2">
            {[
              { value: 'USD', label: '$ USD' },
              { value: 'INR', label: '₹ INR' },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setCurrency(opt.value)}
                aria-pressed={currency === opt.value}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                  currency === opt.value ? 'bg-brand text-white border-brand' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className={labelClass}>PDF template</p>
          <div className="flex gap-2 flex-wrap">
            {TEMPLATES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setTemplate(t.value)}
                aria-pressed={template === t.value}
                title={t.description}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                  template === t.value ? 'bg-brand text-white border-brand' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="max-w-[160px]">
          <label htmlFor="default_tax_rate" className={labelClass}>Tax rate %</label>
          <input
            id="default_tax_rate"
            name="default_tax_rate"
            type="number"
            min={0}
            max={100}
            step={0.01}
            placeholder="0"
            defaultValue={initial.default_tax_rate || ''}
            className={inputClass}
          />
        </div>
      </section>

      {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={isPending}
          className="bg-brand text-white rounded-lg px-5 py-2 text-sm font-medium hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isPending ? 'Saving…' : 'Save'}
        </button>
        {saved && <span className="text-sm text-brand font-medium">✓ Saved</span>}
      </div>
    </form>
  )
}
