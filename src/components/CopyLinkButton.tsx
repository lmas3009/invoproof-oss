'use client'

import { useState } from 'react'

interface Props {
  link: string
}

export function CopyLinkButton({ link }: Props) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      onClick={handleCopy}
      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
    >
      {copied ? '✓ Copied!' : 'Copy link'}
    </button>
  )
}
