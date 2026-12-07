'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function InvoiceDetailError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="p-4 sm:p-8 max-w-4xl">
      <Link href="/invoices" className="text-sm text-gray-500 hover:text-gray-700 mb-6 inline-block">
        ← Invoices
      </Link>
      <div className="bg-white rounded-xl border border-red-200 p-8 text-center">
        <h2 className="text-lg font-semibold text-gray-900">Something went wrong.</h2>
        <p className="text-gray-500 mt-1 text-sm">Please try again.</p>
        <button
          onClick={reset}
          className="mt-4 bg-brand text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-brand-dark transition-colors"
        >
          Try again
        </button>
      </div>
    </div>
  )
}
