'use client'

import { useState, useTransition } from 'react'
import { resendInvoiceEmail } from '@/app/actions/invoices'

export function ResendInvoiceButton({ invoiceId }: { invoiceId: string }) {
  const [isPending, startTransition] = useTransition()
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handle() {
    setError(null)
    startTransition(async () => {
      const result = await resendInvoiceEmail(invoiceId)
      if ('error' in result) {
        setError(result.error)
      } else {
        setSent(true)
        setTimeout(() => setSent(false), 4000)
      }
    })
  }

  if (sent) {
    return (
      <span className="text-sm text-brand font-medium px-3 py-2">
        ✓ Invoice sent to client
      </span>
    )
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={handle}
        disabled={isPending}
        className="border border-gray-300 text-gray-700 rounded-lg px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isPending ? 'Sending…' : 'Resend invoice email'}
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
}
