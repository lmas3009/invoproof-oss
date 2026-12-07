import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { ProfileForm } from '@/components/ProfileForm'
import { UsernameForm } from '@/components/UsernameForm'
import { DeactivateAccountButton } from '@/components/DeactivateAccountButton'
import { APP_URL } from '@/lib/app-url'
import { isBillingEnabled } from '@/lib/billing'

const POLAR_PRODUCT_ID_PRO_MONTHLY = process.env.POLAR_PRODUCT_ID_PRO_MONTHLY
const POLAR_PRODUCT_ID_PRO_LIFETIME = process.env.POLAR_PRODUCT_ID_PRO_LIFETIME

const PLAN_FEATURES = {
  free: ['3 invoices', 'Public profile page', '3 case studies', 'PDF downloads', 'Invoice status tracking'],
  pro: ['Unlimited invoices', 'Unlimited case studies', 'Invoice-verified reviews', 'Full status tracker', 'PDF downloads'],
  lifetime: ['Unlimited invoices', 'Unlimited case studies', 'Invoice-verified reviews', 'Full status tracker', 'PDF downloads'],
}

const FREE_LOCKED = ['Unlimited invoices', 'Unlimited case studies', 'Invoice-verified reviews']

const PLAN_LABELS = {
  free: 'Free',
  pro: 'Pro — $9/mo',
  lifetime: 'Pro Lifetime',
}

type Plan = keyof typeof PLAN_LABELS

function SectionCard({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-100">
        <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
        {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
      </div>
      <div className="p-6">{children}</div>
    </div>
  )
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5">{label}</p>
      <p className="text-sm text-gray-900 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">{value}</p>
    </div>
  )
}

interface Props {
  searchParams: Promise<{ upgraded?: string }>
}

export default async function ProfileSettingsPage({ searchParams }: Props) {
  const { upgraded } = await searchParams
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('users')
    .select('full_name, username, title, bio, created_at')
    .eq('id', user.id)
    .single()

  // plan column added in migration 008 — query separately so a missing column
  // doesn't break the whole page
  const { data: planRow } = await supabase
    .from('users')
    .select('plan')
    .eq('id', user.id)
    .single()

  const appUrl = APP_URL
  const billingEnabled = isBillingEnabled()
  const profileUrl = profile?.username ? `${appUrl}/${profile.username}` : null

  const plan: Plan = ((planRow as any)?.plan as Plan) ?? 'free'

  const checkoutUrl = (productId: string | undefined) => {
    if (!productId) return null
    return `/api/checkout?${new URLSearchParams({ products: productId }).toString()}`
  }

  const monthlyCheckoutUrl = checkoutUrl(POLAR_PRODUCT_ID_PRO_MONTHLY)
  const lifetimeCheckoutUrl = checkoutUrl(POLAR_PRODUCT_ID_PRO_LIFETIME)

  const memberSince = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : '—'

  return (
    <div className="p-4 sm:p-8 max-w-2xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-500 mt-1 text-sm">
            {billingEnabled ? 'Manage your profile, plan, and account.' : 'Manage your profile and account.'}
          </p>
        </div>
        {profileUrl && (
          <Link
            href={`/${profile!.username}`}
            target="_blank"
            className="border border-gray-300 text-gray-700 rounded-lg px-4 py-2 text-sm font-medium hover:bg-gray-50 transition-colors whitespace-nowrap"
          >
            View public profile →
          </Link>
        )}
      </div>

      {/* Plan & Billing — hidden on self-hosted instances without Polar configured */}
      {billingEnabled && (
      <SectionCard title="Plan & Billing" description="Your current plan and what's included.">
        {upgraded && (
          <div className="mb-4 px-4 py-2.5 bg-brand-hover border border-brand-light rounded-lg text-sm text-brand">
            ✓ Payment received — your plan will update shortly.
          </div>
        )}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-brand-light text-brand">
              {PLAN_LABELS[plan]}
            </span>
            <p className="text-xs text-gray-400 mt-1.5">Member since {memberSince}</p>
          </div>
        </div>
        <ul className="space-y-1.5 mb-5">
          {PLAN_FEATURES[plan].map((f) => (
            <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
              <span className="text-brand text-xs">✓</span>
              {f}
            </li>
          ))}
          {plan === 'free' && FREE_LOCKED.map((f) => (
            <li key={f} className="flex items-center gap-2 text-sm text-gray-400">
              <span className="text-gray-300 text-xs">✗</span>
              <span className="line-through">{f}</span>
            </li>
          ))}
        </ul>
        {plan === 'free' && (monthlyCheckoutUrl || lifetimeCheckoutUrl) && (
          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-100">
            {monthlyCheckoutUrl && (
              <a
                href={monthlyCheckoutUrl}
                className="flex-1 text-center py-2.5 px-4 bg-brand text-white text-sm font-semibold rounded-lg hover:bg-brand-dark transition-colors"
              >
                Upgrade to Pro — $9/mo
              </a>
            )}
            {lifetimeCheckoutUrl && (
              <a
                href={lifetimeCheckoutUrl}
                className="flex-1 text-center py-2.5 px-4 border border-brand text-brand text-sm font-semibold rounded-lg hover:bg-brand-hover transition-colors"
              >
                Pro Lifetime — $49 one-time
              </a>
            )}
          </div>
        )}
      </SectionCard>
      )}

      {/* Account info */}
      <SectionCard title="Account" description="Your login details and public identity.">
        <div className="space-y-4">
          <ReadOnlyField label="Email" value={user.email ?? '—'} />
          <UsernameForm username={profile?.username ?? null} appUrl={appUrl} />
        </div>
      </SectionCard>

      {/* Public profile */}
      <SectionCard title="Public Profile" description="Shown on your public portfolio page.">
        <ProfileForm
          fullName={profile?.full_name ?? ''}
          title={profile?.title ?? ''}
          bio={profile?.bio ?? ''}
        />
      </SectionCard>

      {/* Danger zone */}
      <div className="bg-white rounded-xl border border-red-200">
        <div className="px-6 py-4 border-b border-red-100">
          <h2 className="text-sm font-semibold text-red-700">Danger zone</h2>
          <p className="text-xs text-gray-500 mt-0.5">Irreversible actions — proceed with care.</p>
        </div>
        <div className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-gray-900">Deactivate account</p>
              <p className="text-xs text-gray-500 mt-0.5">
                Permanently deletes your account, all invoices, clients, reviews, and case studies. Cannot be undone.
              </p>
            </div>
            <div className="shrink-0">
              <DeactivateAccountButton />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
