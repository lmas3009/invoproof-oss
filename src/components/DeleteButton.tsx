'use client'

import { useState, useTransition } from 'react'

interface Props {
  /** Server action that deletes and redirects, or returns { error }. */
  action: () => Promise<{ error: string } | void>
  label: string
  confirmText: string
}

export function DeleteButton({ action, label, confirmText }: Props) {
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleDelete() {
    setError(null)
    startTransition(async () => {
      const result = await action()
      if (result && 'error' in result) {
        setError(result.error)
        setConfirming(false)
      }
    })
  }

  if (confirming) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-red-700">{confirmText}</span>
        <button
          onClick={handleDelete}
          disabled={isPending}
          className="px-3 py-2 bg-red-600 text-white text-sm font-semibold rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
        >
          {isPending ? 'Deleting…' : 'Delete'}
        </button>
        <button
          onClick={() => setConfirming(false)}
          disabled={isPending}
          className="px-3 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
      </div>
    )
  }

  return (
    <div>
      <button
        onClick={() => setConfirming(true)}
        className="px-4 py-2 border border-red-300 text-red-600 text-sm font-medium rounded-lg hover:bg-red-50 transition-colors"
      >
        {label}
      </button>
      {error && <p className="text-xs text-red-600 mt-2 max-w-xs">{error}</p>}
    </div>
  )
}
