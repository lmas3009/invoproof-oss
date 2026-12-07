import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { NewInvoiceForm } from '@/components/NewInvoiceForm'
import { decryptClient } from '@/lib/crypto'
import { FREE_INVOICE_LIMIT, isLimited } from '@/lib/billing'

export default async function NewInvoicePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: rawClients }, { count: invoiceCount }, { data: profile }] = await Promise.all([
    supabase.from('clients').select('id, name, email, company').eq('user_id', user.id),
    supabase.from('invoices').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
    supabase.from('users').select('plan').eq('id', user.id).single(),
  ])

  const limited = isLimited(profile?.plan)
  const count = invoiceCount ?? 0

  if (limited && count >= FREE_INVOICE_LIMIT) {
    return (
      <div className="p-4 sm:p-8 max-w-xl">
        <a href="/invoices" className="text-sm text-gray-500 hover:text-gray-700 inline-block mb-6">
          ← Invoices
        </a>
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
          <div className="w-12 h-12 bg-brand-light rounded-full flex items-center justify-center mx-auto mb-4">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0F6E56" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </div>
          <h2 className="text-lg font-bold text-gray-900 mb-2">Invoice limit reached</h2>
          <p className="text-sm text-gray-500 mb-1">
            You've used all <strong>{FREE_INVOICE_LIMIT} invoices</strong> included in the free plan.
          </p>
          <p className="text-sm text-gray-500 mb-6">
            Upgrade to Pro for unlimited invoices and unlimited case studies.
          </p>
          <div className="flex flex-col gap-3">
            <Link
              href="/profile"
              className="block py-3 px-6 bg-brand text-white text-sm font-semibold rounded-lg hover:bg-brand-dark transition-colors"
            >
              Upgrade to Pro →
            </Link>
            <Link
              href="/invoices"
              className="block py-3 px-6 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
            >
              Back to invoices
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const year = new Date().getFullYear()
  const seq = String(count + 1).padStart(3, '0')
  const defaultInvoiceNumber = `INV-${year}-${seq}`
  const clients = (rawClients ?? []).map(decryptClient).sort((a, b) => a.name.localeCompare(b.name))
  const remaining = limited ? FREE_INVOICE_LIMIT - count : null

  return (
    <div>
      {remaining !== null && (
        <div className="max-w-2xl mx-auto px-4 sm:px-8 pt-6">
          <div className="bg-brand-hover border border-brand-light rounded-lg px-4 py-2.5 text-sm text-brand flex items-center justify-between gap-3">
            <span>
              This will use <strong>{remaining === 1 ? 'your last' : `${count + 1} of ${FREE_INVOICE_LIMIT}`}</strong> free invoice{remaining === 1 ? '' : 's'}.
            </span>
            <Link href="/profile" className="font-semibold hover:underline whitespace-nowrap">
              Upgrade →
            </Link>
          </div>
        </div>
      )}
      <NewInvoiceForm clients={clients} defaultInvoiceNumber={defaultInvoiceNumber} />
    </div>
  )
}
