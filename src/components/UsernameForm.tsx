'use client'

import { useState, useTransition, useRef } from 'react'
import { updateUsername } from '@/app/actions/auth'

interface Props {
  username: string | null
  appUrl: string
}

export function UsernameForm({ username: initialUsername, appUrl }: Props) {
  const [editing, setEditing] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [current, setCurrent] = useState(initialUsername)
  const inputRef = useRef<HTMLInputElement>(null)

  function startEdit() {
    setEditing(true)
    setError(null)
    setSaved(false)
    setTimeout(() => inputRef.current?.focus(), 0)
  }

  function cancel() {
    setEditing(false)
    setError(null)
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const value = (inputRef.current?.value ?? '').trim()
    if (value === current) {
      setEditing(false)
      return
    }
    setError(null)
    startTransition(async () => {
      const result = await updateUsername(value)
      if (result.error) {
        setError(result.error)
      } else {
        setCurrent(value)
        setEditing(false)
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      }
    })
  }

  return (
    <div>
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5">Username</p>

      {editing ? (
        <form onSubmit={handleSubmit}>
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              name="username"
              type="text"
              defaultValue={current ?? ''}
              placeholder="your-username"
              maxLength={30}
              className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
            />
            <button
              type="submit"
              disabled={isPending}
              className="bg-brand text-white rounded-lg px-3 py-2 text-sm font-medium hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              {isPending ? 'Saving…' : 'Save'}
            </button>
            <button
              type="button"
              onClick={cancel}
              disabled={isPending}
              className="text-sm text-gray-500 hover:text-gray-700 px-2 py-2 transition-colors"
            >
              Cancel
            </button>
          </div>
          {error && (
            <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-1.5 mt-2">{error}</p>
          )}
        </form>
      ) : (
        <div className="flex items-center gap-2">
          <p className="flex-1 text-sm text-gray-900 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
            {current ?? '—'}
          </p>
          <button
            type="button"
            onClick={startEdit}
            className="text-sm text-brand font-medium hover:text-brand-dark transition-colors px-1 py-2 whitespace-nowrap"
          >
            Edit
          </button>
          {saved && (
            <span className="text-sm text-brand font-medium">✓ Saved</span>
          )}
        </div>
      )}

      {current && !editing && (
        <p className="text-xs text-gray-400 mt-1.5">
          Your public profile is at{' '}
          <span className="text-brand font-medium">{appUrl}/{current}</span>
        </p>
      )}
    </div>
  )
}
