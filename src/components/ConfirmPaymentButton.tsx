'use client'

import { useState } from 'react'

interface Props {
  token: string
  freelancerName: string
}

export function ConfirmPaymentButton({ token, freelancerName }: Props) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')

  const handleConfirm = async () => {
    setStatus('loading')
    try {
      const res = await fetch(`/api/invoice/${token}/confirm`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok) {
        if (data.error === 'Already confirmed') {
          setStatus('done')
          return
        }
        throw new Error(data.error ?? 'Failed')
      }
      setStatus('done')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'done') {
    return (
      <div className="text-center bg-green-50 border border-green-200 rounded-xl p-6">
        <p className="text-green-800 font-semibold text-lg">Payment confirmed.</p>
        <p className="text-green-700 text-sm mt-1">
          Thank you — <strong>{freelancerName}</strong> will be notified.
        </p>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="text-center bg-red-50 border border-red-200 rounded-xl p-5">
        <p className="text-red-600 text-sm">Something went wrong. Please try again.</p>
        <button
          onClick={() => setStatus('idle')}
          className="mt-2 text-red-600 text-sm underline"
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <button
      onClick={handleConfirm}
      disabled={status === 'loading'}
      className="w-full bg-brand text-white rounded-xl py-4 text-base font-semibold hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
    >
      {status === 'loading' ? 'Confirming...' : 'Confirm payment received'}
    </button>
  )
}
