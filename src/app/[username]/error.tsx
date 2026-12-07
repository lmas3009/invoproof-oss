'use client'

import { useEffect } from 'react'

export default function PublicProfileError({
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
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-red-200 p-8 max-w-md w-full text-center">
        <h1 className="text-xl font-bold text-gray-900">Something went wrong.</h1>
        <p className="text-gray-500 mt-2 text-sm">Please try again.</p>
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
