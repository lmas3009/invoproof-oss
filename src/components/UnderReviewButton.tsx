'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function UnderReviewButton({ token }: { token: string }) {
  const router = useRouter()
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')

  const handle = async () => {
    setStatus('loading')
    try {
      const res = await fetch(`/api/invoice/${token}/under-review`, { method: 'POST' })
      if (!res.ok) throw new Error()
      router.refresh()
    } catch {
      setStatus('error')
    }
  }

  if (status === 'error') {
    return (
      <p className="text-center text-red-500 text-sm">
        Something went wrong.{' '}
        <button onClick={() => setStatus('idle')} className="underline">Try again</button>
      </p>
    )
  }

  return (
    <button
      onClick={handle}
      disabled={status === 'loading'}
      className="w-full border border-gray-300 text-gray-600 rounded-xl py-3 text-sm font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors"
    >
      {status === 'loading' ? 'Marking…' : 'Mark as under review'}
    </button>
  )
}
