'use client'

import { useState, useTransition } from 'react'
import { sendInvoice } from '@/app/actions/invoices'

interface Props {
  invoiceId: string
  appUrl: string
}

export function SendInvoiceButton({ invoiceId, appUrl }: Props) {
  const [isPending, startTransition] = useTransition()
  const [link, setLink] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [emailWarning, setEmailWarning] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const handleSend = () => {
    startTransition(async () => {
      const result = await sendInvoice(invoiceId)
      if ('error' in result) {
        setError(result.error)
      } else {
        setLink(`${appUrl}/invoice/${result.token}`)
        if (result.emailError) setEmailWarning(result.emailError)
      }
    })
  }

  const handleCopy = () => {
    if (!link) return
    navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (link) {
    return (
      <div className="space-y-3 w-full">
        <div className="bg-brand-hover border border-brand-light rounded-lg p-4">
          <p className="text-sm font-medium text-brand-dark mb-2">
            {emailWarning ? 'Invoice link generated — share it with your client:' : 'Invoice sent! Share this link with your client:'}
          </p>
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={link}
              className="flex-1 text-xs bg-white border border-brand-light rounded-lg px-3 py-2 text-gray-700 focus:outline-none"
            />
            <button
              onClick={handleCopy}
              className="px-3 py-2 text-xs bg-brand text-white rounded-lg hover:bg-brand-dark transition-colors whitespace-nowrap font-medium"
            >
              {copied ? '✓ Copied!' : 'Copy link'}
            </button>
          </div>
        </div>
        {emailWarning && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
            <p className="text-amber-800 text-xs font-medium">Email not delivered</p>
            <p className="text-amber-700 text-xs mt-0.5">{emailWarning}</p>
          </div>
        )}
      </div>
    )
  }

  return (
    <div>
      <button
        onClick={handleSend}
        disabled={isPending}
        className="bg-brand text-white rounded-lg px-5 py-2.5 text-sm font-medium hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isPending ? 'Sending...' : 'Send Invoice'}
      </button>
      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
    </div>
  )
}
