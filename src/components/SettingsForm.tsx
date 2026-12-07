'use client'

import { useState, useTransition } from 'react'
import { updateSettings } from '@/app/actions/settings'

interface Props {
  initial: {
    name: string
    business_name: string
    email: string
    phone: string
    address: string
    default_currency: string
  }
}

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand'
const labelClass = 'block text-xs text-gray-500 font-medium uppercase tracking-wide mb-1.5'

export function SettingsForm({ initial }: Props) {
  const [isPending, startTransition] = useTransition()
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currency, setCurrency] = useState(initial.default_currency)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSaved(false)
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await updateSettings({
        name: fd.get('name'),
        business_name: fd.get('business_name'),
        email: fd.get('email'),
        phone: fd.get('phone'),
        address: fd.get('address'),
        default_currency: currency,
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
    <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
      <div>
        <h2 className="text-sm font-semibold text-gray-900">Your details</h2>
        <p className="text-xs text-gray-500 mt-0.5">Shown in the &ldquo;From&rdquo; section of every invoice PDF.</p>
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

      <div>
        <p className={labelClass}>Default currency for new invoices</p>
        <div className="flex gap-2">
          {[
            { value: 'USD', label: '$ USD' },
            { value: 'INR', label: '₹ INR' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setCurrency(opt.value)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                currency === opt.value ? 'bg-brand text-white border-brand' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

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
