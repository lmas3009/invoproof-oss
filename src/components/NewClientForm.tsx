'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient, updateClient } from '@/app/actions/clients'

interface Props {
  clientId?: string
  initialData?: { name: string; company: string; email: string; phone: string; address: string }
}

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand'
const labelClass = 'block text-xs text-gray-500 font-medium uppercase tracking-wide mb-1.5'

export function NewClientForm({ clientId, initialData }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const isEdit = Boolean(clientId)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const fd = new FormData(e.currentTarget)
    const data = {
      name: String(fd.get('name') ?? '').trim(),
      company: String(fd.get('company') ?? '').trim(),
      email: String(fd.get('email') ?? '').trim(),
      phone: String(fd.get('phone') ?? '').trim(),
      address: String(fd.get('address') ?? '').trim(),
    }

    if (!data.name) return setError('Name is required.')
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
      return setError('Please enter a valid email address.')

    startTransition(async () => {
      const result = isEdit ? await updateClient(clientId!, data) : await createClient(data)
      if ('error' in result) {
        setError(result.error)
      } else {
        router.push('/clients')
        router.refresh()
      }
    })
  }

  return (
    <div className="p-4 sm:p-8 max-w-xl">
      <div className="mb-8">
        <Link href="/clients" className="text-sm text-gray-500 hover:text-gray-700 inline-block mb-6">
          ← Clients
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">{isEdit ? 'Edit client' : 'Add client'}</h1>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <div>
          <label htmlFor="name" className={labelClass}>
            Name
          </label>
          <input type="text" id="name" name="name" required defaultValue={initialData?.name ?? ''} placeholder="Jane Smith" className={inputClass} />
        </div>
        <div>
          <label htmlFor="company" className={labelClass}>
            Company <span className="normal-case font-normal text-gray-400">(optional)</span>
          </label>
          <input type="text" id="company" name="company" defaultValue={initialData?.company ?? ''} placeholder="Acme Corp" className={inputClass} />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>
            Email <span className="normal-case font-normal text-gray-400">(optional)</span>
          </label>
          <input type="email" id="email" name="email" defaultValue={initialData?.email ?? ''} placeholder="jane@company.com" className={inputClass} />
        </div>
        <div>
          <label htmlFor="phone" className={labelClass}>
            Phone <span className="normal-case font-normal text-gray-400">(optional)</span>
          </label>
          <input type="tel" id="phone" name="phone" maxLength={50} defaultValue={initialData?.phone ?? ''} placeholder="+1 555 0100" className={inputClass} />
        </div>
        <div>
          <label htmlFor="address" className={labelClass}>
            Address <span className="normal-case font-normal text-gray-400">(optional, shown on the PDF)</span>
          </label>
          <textarea id="address" name="address" rows={3} defaultValue={initialData?.address ?? ''} placeholder={'123 Main St\nSpringfield'} className={`${inputClass} resize-none`} />
        </div>
        <div className="flex gap-3 justify-end pt-1">
          <Link
            href="/clients"
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isPending}
            className="px-6 py-2 bg-brand text-white rounded-lg text-sm font-semibold hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isPending ? 'Saving…' : isEdit ? 'Save changes' : 'Save client'}
          </button>
        </div>
      </form>
    </div>
  )
}
