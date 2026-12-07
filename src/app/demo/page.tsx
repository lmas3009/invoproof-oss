import type { Metadata } from 'next'
import Link from 'next/link'
import { Logo } from '@/components/Logo'

export const metadata: Metadata = {
  title: 'Sample Profile — See How InvoProof Works',
  description:
    'Preview a live InvoProof portfolio. See how invoice-verified case studies and client reviews are displayed on your public profile.',
  alternates: { canonical: '/demo' },
  openGraph: {
    title: 'Sample Profile — See How InvoProof Works',
    description:
      'Preview a live InvoProof portfolio with verified case studies and client reviews.',
    url: '/demo',
  },
}

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="text-amber-400 text-sm">
      {'★'.repeat(rating)}
      <span className="text-gray-200">{'★'.repeat(5 - rating)}</span>
    </span>
  )
}

const DEMO_CASE_STUDIES = [
  {
    id: '1',
    project_type: 'Web App Development',
    freelancer_description: 'Built a multi-tenant SaaS dashboard for a B2B analytics startup. Included custom charting, role-based access, and a fully responsive design.',
    budget_range: '$4,000 – $8,000',
    duration: '6 weeks',
    rating: 5,
    review: 'Alex delivered ahead of schedule and the code quality was exceptional. The dashboard has been running in production for 6 months without issues. Highly recommend.',
  },
  {
    id: '2',
    project_type: 'Brand & UI Design',
    freelancer_description: 'Redesigned the onboarding flow and full design system for a fintech mobile app. Created component library in Figma with developer handoff.',
    budget_range: '$2,000 – $4,000',
    duration: '3 weeks',
    rating: 5,
    review: 'Transformed our app\'s UX completely. Our onboarding completion rate jumped 40% after launch. Alex understood our brand immediately.',
  },
  {
    id: '3',
    project_type: 'API Integration',
    freelancer_description: 'Integrated Stripe billing, Twilio SMS notifications, and a third-party logistics API into an existing e-commerce platform.',
    budget_range: '$1,500 – $3,000',
    duration: '2 weeks',
    rating: 5,
    review: 'Fast, clean, and well-documented. Everything worked first time. Will definitely hire again for our next integration project.',
  },
  {
    id: '4',
    project_type: 'Mobile App (React Native)',
    freelancer_description: 'Developed a cross-platform mobile app for a property management company. Features include tenant portal, maintenance requests, and push notifications.',
    budget_range: '$6,000 – $10,000',
    duration: '8 weeks',
    rating: 4,
    review: 'Great communication throughout. Delivered exactly what was scoped. Minor delays on the notification system but resolved quickly.',
  },
]

export default function DemoPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Demo banner */}
      <div className="bg-brand text-white text-center py-2.5 px-4 text-sm font-medium">
        This is a sample profile — yours will be built automatically as you complete projects.{' '}
        <Link href="/signup" className="underline underline-offset-2 hover:opacity-80">
          Create your free account →
        </Link>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Alex Chen</h1>
              <p className="text-lg text-gray-500 mt-1">Full-Stack Developer & UI Designer</p>
              <p className="text-gray-600 mt-3 max-w-xl">
                I build clean, fast web products for SaaS teams and startups. 5+ years shipping production code across fintech, logistics, and analytics.
              </p>
            </div>
            <Logo size="sm" />
          </div>
        </div>

        {/* Credibility bar */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          <div className="bg-white rounded-xl border border-gray-200 p-5 text-center">
            <p className="text-3xl font-bold text-gray-900">12</p>
            <p className="text-sm text-gray-500 mt-1">Projects completed</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5 text-center">
            <p className="text-3xl font-bold text-gray-900">11</p>
            <p className="text-sm text-gray-500 mt-1">Reviews collected</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5 text-center">
            <div className="flex items-center justify-center gap-1.5">
              <span className="text-3xl font-bold text-gray-900">4.9</span>
              <span className="text-amber-400 text-2xl">★</span>
            </div>
            <p className="text-sm text-gray-500 mt-1">Avg rating</p>
          </div>
        </div>

        {/* Case study cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {DEMO_CASE_STUDIES.map((cs) => (
            <div key={cs.id} className="bg-white rounded-xl border border-gray-200 p-6 flex flex-col">
              <div className="flex items-start justify-between gap-2 mb-3">
                <span className="inline-block bg-brand-hover text-brand text-xs font-semibold px-2.5 py-1 rounded-full">
                  {cs.project_type}
                </span>
                <StarRating rating={cs.rating} />
              </div>

              <p className="text-sm text-gray-700 leading-relaxed mb-4">
                {cs.freelancer_description}
              </p>

              <blockquote className="border-l-2 border-brand-light pl-3 text-sm text-gray-500 italic mb-4">
                &ldquo;{cs.review}&rdquo;
              </blockquote>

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
          ))}
        </div>

        {/* CTA */}
        <div className="mt-12 bg-white rounded-xl border border-gray-200 p-8 text-center">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Build your profile like this</h2>
          <p className="text-gray-500 text-sm mb-6">
            Every invoice you send and get paid for becomes a verified case study on your public profile. Automatically.
          </p>
          <Link
            href="/signup"
            className="inline-block px-7 py-3 bg-brand text-white text-sm font-semibold rounded-lg hover:bg-brand-dark transition-colors"
          >
            Start for free →
          </Link>
          <p className="text-xs text-gray-400 mt-3">Free forever. No credit card required.</p>
        </div>
      </div>
    </div>
  )
}
