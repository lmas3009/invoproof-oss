'use client'

import { useState, useTransition } from 'react'
import { updateProfile } from '@/app/actions/invoices'

interface Props {
  fullName: string
  title: string
  bio: string
}

export function ProfileForm({ fullName, title, bio }: Props) {
  const [isPending, startTransition] = useTransition()
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSaved(false)
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await updateProfile({
        fullName: fd.get('fullName') as string,
        title: fd.get('title') as string,
        bio: fd.get('bio') as string,
      })
      if ('error' in result) {
        setError(result.error)
      } else {
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">
          Full name
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          defaultValue={fullName}
          placeholder="Alex Johnson"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
        />
      </div>

      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
          Title
          <span className="text-gray-400 font-normal ml-1">— shown on your public profile</span>
        </label>
        <input
          id="title"
          name="title"
          type="text"
          defaultValue={title}
          placeholder="Freelance Designer · Brand Strategist"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
        />
      </div>

      <div>
        <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1">
          Bio
          <span className="text-gray-400 font-normal ml-1">— shown on your public profile</span>
        </label>
        <textarea
          id="bio"
          name="bio"
          rows={4}
          defaultValue={bio}
          placeholder="A short description of what you do and who you work with."
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent resize-none"
        />
      </div>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
      )}

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={isPending}
          className="bg-brand text-white rounded-lg px-5 py-2 text-sm font-medium hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isPending ? 'Saving…' : 'Save changes'}
        </button>
        {saved && (
          <span className="text-sm text-brand font-medium">✓ Saved</span>
        )}
      </div>
    </form>
  )
}
