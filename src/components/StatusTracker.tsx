const STEPS = [
  { key: 'draft', label: 'Draft', tsKey: 'createdAt' },
  { key: 'sent', label: 'Sent', tsKey: 'sentAt' },
  { key: 'viewed', label: 'Viewed', tsKey: 'viewedAt' },
  { key: 'under_review', label: 'Under Review', tsKey: 'underReviewAt' },
  { key: 'paid', label: 'Paid', tsKey: 'paidAt' },
  { key: 'review_requested', label: 'Review Requested', tsKey: 'reviewRequestedAt' },
  { key: 'review_received', label: 'Review Received', tsKey: 'reviewReceivedAt' },
] as const

type StepKey = (typeof STEPS)[number]['key']

interface Props {
  status: StepKey
  createdAt: string
  sentAt?: string | null
  viewedAt?: string | null
  underReviewAt?: string | null
  paidAt?: string | null
  reviewRequestedAt?: string | null
  reviewReceivedAt?: string | null
}

type TsKey = (typeof STEPS)[number]['tsKey']

function formatDate(ts: string | null | undefined): string | null {
  if (!ts) return null
  return new Date(ts).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function StatusTracker(props: Props) {
  const currentIndex = STEPS.findIndex((s) => s.key === props.status)

  return (
    <div className="flex items-start">
      {STEPS.map((step, i) => {
        const isDone = i < currentIndex
        const isCurrent = i === currentIndex
        const isPending = i > currentIndex
        const tsValue = props[step.tsKey as TsKey] as string | null | undefined
        const ts = formatDate(tsValue)

        return (
          <div key={step.key} className="flex flex-1 flex-col items-center min-w-0">
            {/* Connector + circle row */}
            <div className="flex items-center w-full">
              <div
                className={`flex-1 h-0.5 ${
                  i === 0
                    ? 'invisible'
                    : isDone || isCurrent
                      ? 'bg-brand-mid'
                      : 'bg-gray-200'
                }`}
              />
              <div
                className={[
                  'w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold transition-all',
                  isDone ? 'bg-brand text-white' : '',
                  isCurrent ? 'bg-brand text-white ring-4 ring-brand-hover' : '',
                  isPending ? 'bg-gray-100 text-gray-400 border-2 border-gray-200' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {isDone && tsValue ? '✓' : i + 1}
              </div>
              <div
                className={`flex-1 h-0.5 ${
                  i === STEPS.length - 1 ? 'invisible' : isDone ? 'bg-brand-mid' : 'bg-gray-200'
                }`}
              />
            </div>
            {/* Label + timestamp */}
            <div className="mt-2 text-center px-1 w-full">
              <p
                className={`text-xs font-medium leading-tight ${
                  isCurrent
                    ? 'text-brand'
                    : isDone
                      ? 'text-gray-600'
                      : 'text-gray-400'
                }`}
              >
                {step.label}
              </p>
              {ts && <p className="text-xs text-gray-400 mt-0.5 leading-tight">{ts}</p>}
            </div>
          </div>
        )
      })}
    </div>
  )
}
