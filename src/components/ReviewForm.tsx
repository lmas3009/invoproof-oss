'use client'

import { useState, useTransition } from 'react'

interface Props {
  token: string
  freelancerName: string
}

export function ReviewForm({ token, freelancerName }: Props) {
  const [isPending, startTransition] = useTransition()
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [rating, setRating] = useState(0)
  const [hovered, setHovered] = useState(0)
  const [deliveredCount, setDeliveredCount] = useState(0)
  const [likeCount, setLikeCount] = useState(0)

  if (submitted) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
        <div className="text-4xl mb-4">🎉</div>
        <h2 className="text-xl font-bold text-gray-900">Thank you!</h2>
        <p className="text-gray-500 mt-2 text-sm">
          Your review has been submitted. {freelancerName} will be notified.
        </p>
      </div>
    )
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    if (rating === 0) return setError('Please select a star rating.')

    const fd = new FormData(e.currentTarget)
    const whatDelivered = (fd.get('whatDelivered') as string).trim()
    const whatItWasLike = (fd.get('whatItWasLike') as string).trim()

    if (!whatDelivered) return setError('Please describe what was delivered.')
    if (!whatItWasLike) return setError('Please describe what it was like working together.')

    startTransition(async () => {
      const res = await fetch(`/api/review/${token}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, whatDelivered, whatItWasLike }),
      })
      const json = await res.json()
      if (!res.ok) {
        setError(json.error ?? 'Something went wrong. Please try again.')
      } else {
        setSubmitted(true)
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {/* Star rating */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          Overall rating
        </label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(0)}
              className="text-3xl leading-none focus:outline-none transition-transform hover:scale-110"
            >
              <span
                className={
                  star <= (hovered || rating) ? 'text-amber-400' : 'text-gray-200'
                }
              >
                ★
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* What did they deliver */}
      <div>
        <label
          htmlFor="whatDelivered"
          className="block text-sm font-semibold text-gray-700 mb-1.5"
        >
          What did they deliver?
        </label>
        <textarea
          id="whatDelivered"
          name="whatDelivered"
          rows={3}
          maxLength={300}
          required
          placeholder={`Describe the work ${freelancerName} completed for you.`}
          onChange={(e) => setDeliveredCount(e.target.value.length)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand resize-none"
        />
        <p className="text-xs text-gray-400 mt-1 text-right">{deliveredCount}/300</p>
      </div>

      {/* What was it like working with them */}
      <div>
        <label
          htmlFor="whatItWasLike"
          className="block text-sm font-semibold text-gray-700 mb-1.5"
        >
          What was it like working with them?
        </label>
        <textarea
          id="whatItWasLike"
          name="whatItWasLike"
          rows={3}
          maxLength={300}
          required
          placeholder="Describe the experience — communication, reliability, quality…"
          onChange={(e) => setLikeCount(e.target.value.length)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand resize-none"
        />
        <p className="text-xs text-gray-400 mt-1 text-right">{likeCount}/300</p>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full py-3 bg-brand text-white rounded-xl font-semibold text-sm hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isPending ? 'Submitting…' : 'Submit review'}
      </button>
    </form>
  )
}
