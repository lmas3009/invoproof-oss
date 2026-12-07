import Link from 'next/link'

interface Props {
  invoiceId: string
  clientName: string
}

export function CaseStudyPrompt({ invoiceId, clientName }: Props) {
  return (
    <div className="bg-brand-hover border border-brand-light rounded-xl p-5 flex items-start gap-4">
      <span className="text-2xl shrink-0">🎉</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-brand-dark">
          {clientName} left you a review!
        </p>
        <p className="text-sm text-brand mt-1 mb-3">
          Add 2 lines about this project to publish it to your portfolio.
        </p>
        <Link
          href={`/invoices/${invoiceId}/case-study/new`}
          className="inline-block bg-brand text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-dark transition-colors"
        >
          Publish case study
        </Link>
      </div>
    </div>
  )
}
