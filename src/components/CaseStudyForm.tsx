'use client'

import { useState, useTransition } from 'react'
import { createCaseStudy } from '@/app/actions/invoices'

const BUDGET_OPTIONS = ['Under $500', '$500–$1,000', '$1,000–$5,000', '$5,000+']

interface Props {
  invoiceId: string
  clientName: string
}

export function CaseStudyForm({ invoiceId, clientName }: Props) {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [isVisible, setIsVisible] = useState(true)
  const [charCount, setCharCount] = useState(0)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const fd = new FormData(e.currentTarget)

    const projectType = (fd.get('projectType') as string).trim()
    const whatDelivered = (fd.get('whatDelivered') as string).trim()
    const budgetRange = fd.get('budgetRange') as string
    const duration = (fd.get('duration') as string).trim()

    if (!projectType) return setError('Project type is required.')
    if (!whatDelivered) return setError('Please describe what you delivered.')
    if (whatDelivered.length > 280) return setError('Description must be 280 characters or fewer.')
    if (!budgetRange) return setError('Please select a budget range.')
    if (!duration) return setError('Project duration is required.')

    startTransition(async () => {
      const result = await createCaseStudy({
        invoiceId,
        projectType,
        whatDelivered,
        budgetRange,
        duration,
        isVisible,
      })
      if (result && 'error' in result) {
        setError(result.error)
      }
      // createCaseStudy redirects on success
    })
  }

  return (
    <form onSubmit={handleSubmit} className="p-8 max-w-2xl">
      <div className="mb-8">
        <a
          href={`/invoices/${invoiceId}`}
          className="text-sm text-gray-500 hover:text-gray-700 inline-block mb-6"
        >
          ← Back to invoice
        </a>
        <h1 className="text-2xl font-bold text-gray-900">Publish case study</h1>
        <p className="text-gray-500 mt-1 text-sm">
          {clientName} left you a verified review. Add 2 lines to publish this to your portfolio.
        </p>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <div>
          <label
            htmlFor="projectType"
            className="block text-xs text-gray-500 font-medium uppercase tracking-wide mb-1.5"
          >
            Project type
          </label>
          <input
            type="text"
            id="projectType"
            name="projectType"
            placeholder="e.g. Brand Identity, Web Development, Copywriting"
            required
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand"
          />
        </div>

        <div>
          <label
            htmlFor="whatDelivered"
            className="block text-xs text-gray-500 font-medium uppercase tracking-wide mb-1.5"
          >
            What you delivered{' '}
            <span className="normal-case font-normal text-gray-400">(max 280 chars)</span>
          </label>
          <textarea
            id="whatDelivered"
            name="whatDelivered"
            rows={3}
            maxLength={280}
            placeholder="Briefly describe the work you did and the outcome for the client."
            required
            onChange={(e) => setCharCount(e.target.value.length)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand resize-none"
          />
          <p className="text-xs text-gray-400 mt-1 text-right">{charCount}/280</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="budgetRange"
              className="block text-xs text-gray-500 font-medium uppercase tracking-wide mb-1.5"
            >
              Budget range
            </label>
            <select
              id="budgetRange"
              name="budgetRange"
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand"
            >
              <option value="">Select…</option>
              {BUDGET_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="duration"
              className="block text-xs text-gray-500 font-medium uppercase tracking-wide mb-1.5"
            >
              Project duration
            </label>
            <input
              type="text"
              id="duration"
              name="duration"
              placeholder="e.g. 2 weeks, 1 month"
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <div>
            <p className="text-sm font-medium text-gray-700">Show on public profile</p>
            <p className="text-xs text-gray-400 mt-0.5">
              Visible at your portfolio URL
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isVisible}
            onClick={() => setIsVisible((v) => !v)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 ${
              isVisible ? 'bg-brand' : 'bg-gray-200'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                isVisible ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      <div className="flex gap-3 justify-end mt-6">
        <a
          href={`/invoices/${invoiceId}`}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          Cancel
        </a>
        <button
          type="submit"
          disabled={isPending}
          className="px-6 py-2 bg-brand text-white rounded-lg text-sm font-semibold hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isPending ? 'Publishing…' : 'Publish to portfolio'}
        </button>
      </div>
    </form>
  )
}
