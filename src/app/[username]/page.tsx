import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { Logo } from '@/components/Logo'
import { ShareProfileButtons } from '@/components/ShareProfileButtons'
import { APP_URL } from '@/lib/app-url'

export const dynamic = 'force-dynamic'


interface Props {
  params: Promise<{ username: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params
  const { data: profile } = await supabaseAdmin
    .from('users')
    .select('full_name, title, bio')
    .eq('username', username)
    .single()

  if (!profile) return { title: 'Profile not found' }

  const name = profile.full_name ?? `@${username}`
  const title = `${name} — Verified Work Portfolio`
  const description =
    profile.bio ??
    (profile.title
      ? `${name}, ${profile.title}. Invoice-verified client reviews and case studies on InvoProof.`
      : `View ${name}'s invoice-verified portfolio and client reviews on InvoProof.`)

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${APP_URL}/${username}`,
      type: 'profile',
      images: [
        {
          url: `/${username}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`/${username}/opengraph-image`],
    },
    alternates: { canonical: `${APP_URL}/${username}` },
  }
}

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="text-amber-400 text-sm">
      {'★'.repeat(rating)}
      <span className="text-gray-200">{'★'.repeat(5 - rating)}</span>
    </span>
  )
}

export default async function PublicProfilePage({ params }: Props) {
  const { username } = await params

  const { data: profile } = await supabaseAdmin
    .from('users')
    .select('id, full_name, title, bio')
    .eq('username', username)
    .single()

  if (!profile) notFound()

  // Get all invoice IDs for this user
  const { data: userInvoices } = await supabaseAdmin
    .from('invoices')
    .select('id')
    .eq('user_id', profile.id)

  const invoiceIds = (userInvoices ?? []).map((i) => i.id)

  const [{ count: projectsCompleted }, submittedReviews, { data: caseStudies }] =
    await Promise.all([
      supabaseAdmin
        .from('invoices')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', profile.id)
        .eq('status', 'review_received'),
      invoiceIds.length > 0
        ? supabaseAdmin
            .from('reviews')
            .select('rating')
            .in('invoice_id', invoiceIds)
            .not('submitted_at', 'is', null)
        : Promise.resolve({ data: [] }),
      supabaseAdmin
        .from('case_studies')
        .select(
          'id, project_type, freelancer_description, budget_range, duration, is_visible, review_id, reviews(rating, what_it_was_like, submitted_at)'
        )
        .eq('user_id', profile.id)
        .eq('is_visible', true)
        .order('created_at', { ascending: false }),
    ])

  const reviews = submittedReviews?.data ?? []
  const reviewsCollected = reviews.length
  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + (r.rating ?? 0), 0) / reviews.length
      : 0

  // Only show case studies that have a linked review with submitted_at
  const visibleCaseStudies = (caseStudies ?? []).filter((cs) => {
    const review = Array.isArray(cs.reviews) ? cs.reviews[0] : cs.reviews
    return review && review.submitted_at
  })

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: {
      '@type': 'Person',
      name: profile.full_name,
      url: `${APP_URL}/${username}`,
      jobTitle: profile.title ?? undefined,
      description: profile.bio ?? undefined,
      sameAs: [`${APP_URL}/${username}`],
    },
    ...(reviewsCollected > 0 && avgRating > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: avgRating.toFixed(1),
            reviewCount: reviewsCollected,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{profile.full_name}</h1>
              {profile.title && (
                <p className="text-lg text-gray-500 mt-1">{profile.title}</p>
              )}
              {profile.bio && (
                <p className="text-gray-600 mt-3 max-w-xl">{profile.bio}</p>
              )}
            </div>
            <div className="flex flex-col items-end gap-3">
              <Logo size="sm" />
              <ShareProfileButtons url={`${APP_URL}/${username}`} name={profile.full_name ?? `@${username}`} />
            </div>
          </div>
        </div>

        {/* Credibility bar */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          <div className="bg-white rounded-xl border border-gray-200 p-5 text-center">
            <p className="text-3xl font-bold text-gray-900">{projectsCompleted ?? 0}</p>
            <p className="text-sm text-gray-500 mt-1">Projects completed</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5 text-center">
            <p className="text-3xl font-bold text-gray-900">{reviewsCollected}</p>
            <p className="text-sm text-gray-500 mt-1">Reviews collected</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5 text-center">
            {reviewsCollected > 0 ? (
              <>
                <div className="flex items-center justify-center gap-1.5">
                  <span className="text-3xl font-bold text-gray-900">
                    {avgRating.toFixed(1)}
                  </span>
                  <span className="text-amber-400 text-2xl">★</span>
                </div>
                <p className="text-sm text-gray-500 mt-1">Avg rating</p>
              </>
            ) : (
              <>
                <p className="text-3xl font-bold text-gray-300">—</p>
                <p className="text-sm text-gray-400 mt-1">Avg rating</p>
              </>
            )}
          </div>
        </div>

        {/* Case study cards */}
        {visibleCaseStudies.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
            <p className="text-gray-400 text-sm">
              Projects will appear here once completed.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {visibleCaseStudies.map((cs) => {
              const review = (Array.isArray(cs.reviews) ? cs.reviews[0] : cs.reviews) as {
                rating: number | null
                what_it_was_like: string | null
              } | null

              const snippet = review?.what_it_was_like
                ? review.what_it_was_like.slice(0, 120) +
                  (review.what_it_was_like.length > 120 ? '…' : '')
                : null

              return (
                <div
                  key={cs.id}
                  className="bg-white rounded-xl border border-gray-200 p-6 flex flex-col"
                >
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="inline-block bg-brand-hover text-brand text-xs font-semibold px-2.5 py-1 rounded-full">
                      {cs.project_type}
                    </span>
                    {review?.rating ? <StarRating rating={review.rating} /> : null}
                  </div>

                  <p className="text-sm text-gray-700 leading-relaxed mb-4">
                    {cs.freelancer_description}
                  </p>

                  {snippet && (
                    <blockquote className="border-l-2 border-brand-light pl-3 text-sm text-gray-500 italic mb-4">
                      &ldquo;{snippet}&rdquo;
                    </blockquote>
                  )}

                  <div className="flex items-center gap-3 text-xs text-gray-400 mt-auto pt-3 border-t border-gray-50">
                    <span>{cs.budget_range}</span>
                    <span>·</span>
                    <span>{cs.duration}</span>
                  </div>

                  <div className="mt-3">
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                      <span>✓</span>
                      <span>Verified — tied to a paid invoice</span>
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Powered by InvoProof — CTA for visiting clients/prospects */}
        <div className="mt-14 pt-8 border-t border-gray-200 text-center">
          <p className="text-sm text-gray-500">
            Portfolio powered by{' '}
            <span className="font-semibold text-gray-700">InvoProof</span>
          </p>
          <p className="text-sm text-gray-400 mt-1">
            Turn your paid invoices into verified case studies like this one.
          </p>
          <Link
            href="/signup"
            className="inline-block mt-4 px-5 py-2.5 bg-brand text-white text-sm font-semibold rounded-lg hover:bg-brand-dark transition-colors"
          >
            Create your free profile →
          </Link>
        </div>
      </div>
    </div>
  )
}
