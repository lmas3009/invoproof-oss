'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createClient_action, updateClient_action } from '@/app/actions/clients'

interface Props {
  clientId?: string
  initialData?: { name: string; email: string; company?: string | null }
}

export function NewClientForm({ clientId, initialData }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const isEdit = Boolean(clientId)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const fd = new FormData(e.currentTarget)
    const name = (fd.get('name') as string).trim()
    const email = (fd.get('email') as string).trim()
    const company = (fd.get('company') as string).trim()

    if (!name) return setError('Name is required.')
    if (!email) return setError('Email is required.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Please enter a valid email address.')
    if (!company) return setError('Company is required.')

    startTransition(async () => {
      const result = isEdit
        ? await updateClient_action(clientId!, { name, email, company })
        : await createClient_action({ name, email, company })
      if ('error' in result) {
        setError(result.error)
      } else {
        router.push('/clients')
      }
    })
  }

  return (
    <div className="p-4 sm:p-8 max-w-xl">
      <div className="mb-8">
        <a href="/clients" className="text-sm text-gray-500 hover:text-gray-700 inline-block mb-6">
          ← Clients
        </a>
        <h1 className="text-2xl font-bold text-gray-900">{isEdit ? 'Edit client' : 'Add client'}</h1>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <div>
          <label
            htmlFor="name"
            className="block text-xs text-gray-500 font-medium uppercase tracking-wide mb-1.5"
          >
            Name
          </label>
          <input
            type="text"
            id="name"
            name="name"
            defaultValue={initialData?.name ?? ''}
            placeholder="Jane Smith"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand"
          />
        </div>
        <div>
          <label
            htmlFor="email"
            className="block text-xs text-gray-500 font-medium uppercase tracking-wide mb-1.5"
          >
            Email
          </label>
          <input
            type="email"
            id="email"
            name="email"
            defaultValue={initialData?.email ?? ''}
            placeholder="jane@company.com"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand"
          />
        </div>
        <div>
          <label
            htmlFor="company"
            className="block text-xs text-gray-500 font-medium uppercase tracking-wide mb-1.5"
          >
            Company
          </label>
          <input
            type="text"
            id="company"
            name="company"
            defaultValue={initialData?.company ?? ''}
            placeholder="Acme Corp"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand"
          />
        </div>
        <div className="flex gap-3 justify-end pt-1">
          <a
            href="/clients"
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Cancel
          </a>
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
