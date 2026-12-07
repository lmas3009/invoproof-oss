'use client'

import { useActionState } from 'react'
import { saveUsername } from '@/app/actions/auth'
import { APP_HOST } from '@/lib/app-url'

export function OnboardingForm() {
  const [state, action, pending] = useActionState(saveUsername, undefined)

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
          Username
        </label>
        <div className="flex items-center rounded-lg border border-gray-300 px-3 py-2 focus-within:ring-2 focus-within:ring-brand focus-within:border-transparent">
          <span className="text-gray-400 text-sm select-none mr-0.5">{APP_HOST}/</span>
          <input
            id="username"
            name="username"
            type="text"
            placeholder="yourname"
            required
            autoFocus
            className="flex-1 text-sm focus:outline-none bg-transparent"
          />
        </div>
        <p className="text-xs text-gray-400 mt-1">
          Lowercase letters, numbers, and hyphens only.
        </p>
        {state?.error && (
          <p className="text-red-500 text-xs mt-1">{state.error}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full bg-brand text-white rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {pending ? 'Saving...' : 'Claim username'}
      </button>
    </form>
  )
}
