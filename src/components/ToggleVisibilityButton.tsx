'use client'

import { useState, useTransition } from 'react'
import { toggleCaseStudyVisibility } from '@/app/actions/invoices'

interface Props {
  caseStudyId: string
  initialVisible: boolean
}

export function ToggleVisibilityButton({ caseStudyId, initialVisible }: Props) {
  const [isVisible, setIsVisible] = useState(initialVisible)
  const [isPending, startTransition] = useTransition()

  function handleToggle() {
    const next = !isVisible
    setIsVisible(next)
    startTransition(async () => {
      const result = await toggleCaseStudyVisibility(caseStudyId, next)
      if (result.error) {
        setIsVisible(!next)
      }
    })
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isPending}
      title={isVisible ? 'Hide from profile' : 'Show on profile'}
      className={`text-xs px-2.5 py-1 rounded-full font-medium transition-colors disabled:opacity-50 ${
        isVisible
          ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
          : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
      }`}
    >
      {isVisible ? 'Visible' : 'Hidden'}
    </button>
  )
}
