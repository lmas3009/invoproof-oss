import { supabaseAdmin } from '@/lib/supabase/admin'
import { ReviewForm } from '@/components/ReviewForm'
import { Logo } from '@/components/Logo'

interface Props {
  params: Promise<{ token: string }>
}

export default async function ReviewPage({ params }: Props) {
  const { token } = await params

  if (!/^[0-9a-f]{64}$/.test(token)) {
    return <ReviewMessage body="Invalid link" />
  }

  const { data: review } = await supabaseAdmin
    .from('reviews')
    .select('id, token_used, token_expires_at, invoice_id')
    .eq('token', token)
    .single()

  if (!review) {
    return <ReviewMessage body="Invalid link" />
  }

  if (review.token_used) {
    return <ReviewMessage body="This review link is no longer active." />
  }

  if (new Date() > new Date(review.token_expires_at)) {
    return <ReviewMessage body="This review link has expired." />
  }

  const { data: invoice } = await supabaseAdmin
    .from('invoices')
    .select('invoice_number, users(full_name)')
    .eq('id', review.invoice_id)
    .single()

  const freelancerName = (() => {
    const u = invoice?.users
    return (Array.isArray(u) ? u[0] : u)?.full_name ?? 'your service provider'
  })()

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-lg mx-auto">
        <div className="text-center mb-8">
          <Logo size="sm" />
          <h1 className="text-2xl font-bold text-gray-900 mt-3">
            How did your project with {freelancerName} go?
          </h1>
          <p className="text-gray-500 text-sm mt-2">
            Takes under 2 minutes. Your feedback means a lot.
          </p>
        </div>
        <ReviewForm token={token} freelancerName={freelancerName} />
      </div>
    </div>
  )
}

function ReviewMessage({ body }: { body: string }) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-gray-200 p-8 max-w-md w-full text-center">
        <p className="text-gray-700 font-medium">{body}</p>
      </div>
    </div>
  )
}
