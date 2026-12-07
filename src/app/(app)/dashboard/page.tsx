import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { CaseStudyPrompt } from '@/components/CaseStudyPrompt'
import { decrypt } from '@/lib/crypto'
import { FREE_INVOICE_LIMIT, FREE_CASE_STUDY_LIMIT, isLimited } from '@/lib/billing'

const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-600',
  sent: 'bg-blue-100 text-blue-700',
  viewed: 'bg-brand-light text-brand',
  under_review: 'bg-amber-100 text-amber-700',
  paid: 'bg-green-100 text-green-700',
  review_requested: 'bg-yellow-100 text-yellow-700',
  review_received: 'bg-emerald-100 text-emerald-700',
}

const STATUS_LABELS: Record<string, string> = {
  draft: 'Draft',
  sent: 'Sent',
  viewed: 'Viewed',
  under_review: 'Under Review',
  paid: 'Paid',
  review_requested: 'Review Requested',
  review_received: 'Review Received',
}

function UsageBar({ label, used, limit }: { label: string; used: number; limit: number }) {
  const pct = Math.min(100, Math.round((used / limit) * 100))
  const atLimit = used >= limit
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-sm text-gray-600">{label}</span>
        <span className={`text-sm font-medium ${atLimit ? 'text-amber-600' : 'text-gray-700'}`}>
          {used} / {limit}
        </span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${atLimit ? 'bg-amber-400' : 'bg-brand'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('users')
    .select('full_name, username')
    .eq('id', user!.id)
    .single()

  // plan column queried separately so a missing column doesn't break the whole page
  const { data: planRow } = await supabase
    .from('users')
    .select('plan')
    .eq('id', user!.id)
    .single()

  const [
    { count: totalSent },
    { count: totalPaid },
    { count: awaitingPayment },
    { count: reviewsCollected },
    { data: recentInvoices },
    { data: caseStudies },
    { data: reviewPending },
    { count: totalInvoiceCount },
    { count: totalCaseStudyCount },
  ] = await Promise.all([
    supabase
      .from('invoices')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user!.id)
      .neq('status', 'draft'),
    supabase
      .from('invoices')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user!.id)
      .in('status', ['paid', 'review_requested', 'review_received']),
    supabase
      .from('invoices')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user!.id)
      .in('status', ['sent', 'viewed']),
    supabase
      .from('invoices')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user!.id)
      .eq('status', 'review_received'),
    supabase
      .from('invoices')
      .select('id, invoice_number, status, total_amount, currency, updated_at, clients(name)')
      .eq('user_id', user!.id)
      .order('updated_at', { ascending: false })
      .limit(10),
    supabase
      .from('case_studies')
      .select('invoice_id')
      .eq('user_id', user!.id),
    supabase
      .from('invoices')
      .select('id, invoice_number, clients(name)')
      .eq('user_id', user!.id)
      .eq('status', 'review_received'),
    supabase
      .from('invoices')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user!.id),
    supabase
      .from('case_studies')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user!.id),
  ])

  const limited = isLimited((planRow as any)?.plan)

  const caseStudyInvoiceIds = new Set((caseStudies ?? []).map((cs) => cs.invoice_id))
  const needsCaseStudy = (reviewPending ?? []).filter((inv) => !caseStudyInvoiceIds.has(inv.id))

  const stats = [
    { label: 'Invoices sent', value: String(totalSent ?? 0) },
    { label: 'Total paid', value: String(totalPaid ?? 0) },
    { label: 'Awaiting payment', value: String(awaitingPayment ?? 0) },
    { label: 'Reviews collected', value: String(reviewsCollected ?? 0) },
  ]

  return (
    <div className="p-4 sm:p-8 max-w-5xl">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {profile?.full_name ?? 'there'}
          </h1>
          <p className="text-gray-500 mt-1 text-sm">
            Here&apos;s an overview of your InvoProof activity.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/invoices/new"
            className="bg-brand text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-brand-dark transition-colors"
          >
            New Invoice
          </Link>
          <Link
            href="/clients/new"
            className="border border-gray-300 text-gray-700 rounded-lg px-4 py-2 text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Add Client
          </Link>
          {profile?.username && (
            <Link
              href={`/${profile.username}`}
              target="_blank"
              className="border border-gray-300 text-gray-700 rounded-lg px-4 py-2 text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              View my profile →
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-5">
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {limited && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-700">Free plan usage</h2>
            <Link href="/profile" className="text-xs font-medium text-brand hover:underline">
              Upgrade to Pro →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <UsageBar
              label="Invoices"
              used={totalInvoiceCount ?? 0}
              limit={FREE_INVOICE_LIMIT}
            />
            <UsageBar
              label="Case studies"
              used={totalCaseStudyCount ?? 0}
              limit={FREE_CASE_STUDY_LIMIT}
            />
          </div>
        </div>
      )}

      {needsCaseStudy.length > 0 && (
        <div className="mb-8 space-y-3">
          {needsCaseStudy.map((inv) => {
            const rawClient = inv.clients
            const client = (Array.isArray(rawClient) ? rawClient[0] : rawClient) as { name: string } | null
            const clientName = client?.name ? decrypt(client.name) : 'Your client'
            return (
              <CaseStudyPrompt
                key={inv.id}
                invoiceId={inv.id}
                clientName={clientName}
              />
            )
          })}
        </div>
      )}

      {(recentInvoices ?? []).length > 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-700">Recent activity</h2>
          </div>
          <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[520px]">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Invoice
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Client
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Status
                </th>
                <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {recentInvoices!.map((invoice) => {
                const rawClient = invoice.clients
                const client = (Array.isArray(rawClient) ? rawClient[0] : rawClient) as { name: string } | null
                const clientName = client?.name ? decrypt(client.name) : '—'
                return (
                  <tr
                    key={invoice.id}
                    className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <Link
                        href={`/invoices/${invoice.id}`}
                        className="font-medium text-brand hover:underline"
                      >
                        {invoice.invoice_number}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-gray-700">{clientName}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[invoice.status] ?? 'bg-gray-100 text-gray-600'}`}
                      >
                        {STATUS_LABELS[invoice.status] ?? invoice.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-medium">
                      {invoice.currency === 'INR' ? '₹' : '$'}{Number(invoice.total_amount).toFixed(2)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
          <p className="text-gray-400 text-sm">
            No activity yet. Send your first invoice to get started.
          </p>
          <Link
            href="/invoices/new"
            className="inline-block mt-4 bg-brand text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-brand-dark transition-colors"
          >
            New invoice
          </Link>
        </div>
      )}
    </div>
  )
}
