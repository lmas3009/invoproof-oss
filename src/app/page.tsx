'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Inter } from 'next/font/google'
import { Logo } from '@/components/Logo'

const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700'] })

// Data
const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Pricing', href: '#pricing' },
]

const FEATURES = [
  {
    title: 'Invoice builder',
    desc: 'Create clean, professional invoices with line items, due dates, and auto-calculated totals.',
  },
  {
    title: 'Real-time status tracker',
    desc: 'See exactly where every invoice is: Draft → Sent → Viewed → Paid → Reviewed.',
  },
  {
    title: 'Invoice-verified reviews',
    desc: 'Every review is tied to a real paid invoice. Not self-submitted. Not fake. Verified proof.',
  },
  {
    title: 'Auto-built portfolio',
    desc: 'Your public profile page builds itself from your completed work. No manual updates ever.',
  },
  {
    title: 'Case study pages',
    desc: 'Turn each project into a case study with your description, budget range, and a verified client review.',
  },
  {
    title: 'PDF invoices',
    desc: 'Download and share professional PDF invoices from any device.',
  },
]

const FAQS = [
  {
    q: 'Do clients need to create an account?',
    a: 'No. Clients receive a link to confirm payment and leave a review. No account, no app, no friction.',
  },
  {
    q: 'Are the reviews really verified?',
    a: 'Yes. Every review is tied to a specific paid invoice in InvoProof. It cannot be submitted without a real invoice being paid first.',
  },
  {
    q: 'What happens to my profile on the free plan?',
    a: 'Your public profile stays live as long as your account is active. Free plan shows up to 3 case studies.',
  },
  {
    q: 'Can I hide a case study from my profile?',
    a: 'Yes. You control which projects appear publicly. Toggle any case study on or off at any time.',
  },
  {
    q: 'Do you take a cut of my invoice payments?',
    a: 'No. InvoProof does not process payments. You collect money your own way — bank transfer, PayPal, whatever works for you.',
  },
]

// Minimum verified reviews before showing the real social-proof bar —
// avoids an embarrassing "trusted by 1 person" claim early on.
const MIN_REVIEWS_TO_SHOW_PROOF = 5

const SAMPLE_CASE_STUDIES = [
  {
    type: 'Web App Development',
    desc: 'Built a multi-tenant SaaS dashboard for a B2B analytics startup.',
    budget: '$4,000 – $8,000',
    duration: '6 weeks',
    rating: 5,
    review: '"Alex delivered ahead of schedule and the code quality was exceptional. Highly recommend."',
  },
  {
    type: 'Brand & UI Design',
    desc: 'Redesigned the onboarding flow and design system for a fintech mobile app.',
    budget: '$2,000 – $4,000',
    duration: '3 weeks',
    rating: 5,
    review: '"Transformed our app\'s UX completely. Our conversion rate jumped 40% after launch."',
  },
]

// Micro-components
function StarRating({ count = 5, filled = 5 }: { count?: number; filled?: number }) {
  return (
    <span className="inline-flex gap-0.5">
      {Array.from({ length: count }).map((_, i) => (
        <svg
          key={i}
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill={i < filled ? '#F59E0B' : '#E5E7EB'}
          xmlns="http://www.w3.org/2000/svg"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </span>
  )
}

function IconDocument() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  )
}

function IconCheckCircle() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  )
}

function IconStar() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  )
}

function IconChevronDown() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  )
}

function IconMenu() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  )
}

function IconX() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}

function ArrowRight() {
  return (
    <svg width="36" height="20" viewBox="0 0 36 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 10h28M24 4l8 6-8 6" stroke="#D1D5DB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ArrowDown() {
  return (
    <svg width="20" height="36" viewBox="0 0 20 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 2v28M4 24l6 8 6-8" stroke="#D1D5DB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// Main page
interface SiteStats {
  reviewsCollected: number
  avgRating: number
  professionalsCount: number
}

export default function LandingPage() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [stats, setStats] = useState<SiteStats | null>(null)

  useEffect(() => {
    fetch('/api/stats')
      .then((res) => res.json())
      .then(setStats)
      .catch(() => {})
  }, [])

  const showProof = (stats?.reviewsCollected ?? 0) >= MIN_REVIEWS_TO_SHOW_PROOF

  return (
    <div
      className={inter.className}
      style={{ color: '#111827', backgroundColor: '#ffffff' }}
    >
      {/* NAVBAR */}
      <header
        className="sticky top-0 z-50 bg-white"
        style={{ borderBottom: '1px solid #E5E7EB', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="select-none">
              <Logo size="md" />
            </Link>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-8">
              {NAV_LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  className="text-sm font-medium"
                  style={{ color: '#6B7280', transition: 'color 150ms' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#111827')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#6B7280')}
                >
                  {l.label}
                </a>
              ))}
            </nav>

            {/* Desktop CTA */}
            <div className="hidden md:block">
              <Link
                href="/signup"
                className="inline-block px-4 py-2 text-sm font-semibold text-white"
                style={{
                  backgroundColor: '#0F6E56',
                  borderRadius: '8px',
                  transition: 'opacity 150ms',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.88')}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
              >
                Get started free
              </Link>
            </div>

            {/* Hamburger */}
            <button
              className="md:hidden p-2 rounded-lg"
              style={{ color: '#111827' }}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <IconX /> : <IconMenu />}
            </button>
          </div>

          {/* Mobile dropdown */}
          {mobileOpen && (
            <div
              className="md:hidden flex flex-col gap-4 pb-5 pt-3"
              style={{ borderTop: '1px solid #E5E7EB' }}
            >
              {NAV_LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  className="text-sm font-medium"
                  style={{ color: '#111827' }}
                  onClick={() => setMobileOpen(false)}
                >
                  {l.label}
                </a>
              ))}
              <Link
                href="/signup"
                className="block text-center py-3 text-sm font-semibold text-white"
                style={{ backgroundColor: '#0F6E56', borderRadius: '8px' }}
                onClick={() => setMobileOpen(false)}
              >
                Get started free
              </Link>
            </div>
          )}
        </div>
      </header>

      {/* HERO */}
      <section
        className="py-12 md:py-20"
        style={{ background: 'linear-gradient(180deg, #F0FDF9 0%, #FFFFFF 100%)' }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Copy */}
          <div className="max-w-3xl mx-auto text-center">
            <h1
              className="font-bold tracking-tight leading-tight"
              style={{ fontSize: 'clamp(32px, 5vw, 48px)', color: '#111827' }}
            >
              Invoice. Get paid. Prove your work.
            </h1>
            <p
              className="mt-5 text-lg leading-relaxed"
              style={{ color: '#6B7280' }}
            >
              InvoProof turns every paid invoice into a verified case study on your public
              portfolio. No more chasing reviews. No more blank portfolio pages.
            </p>

            {/* CTAs */}
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/signup"
                className="px-7 py-3.5 text-base font-semibold text-white text-center"
                style={{
                  backgroundColor: '#0F6E56',
                  borderRadius: '8px',
                  transition: 'opacity 150ms',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.88')}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
              >
                Start for free →
              </Link>
              <Link
                href="/demo"
                className="px-7 py-3.5 text-base font-semibold text-center"
                style={{
                  color: '#0F6E56',
                  border: '1.5px solid #0F6E56',
                  borderRadius: '8px',
                  backgroundColor: 'transparent',
                  transition: 'background-color 150ms',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F0FDF9')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                See a live profile →
              </Link>
            </div>
            <p className="mt-4 text-sm" style={{ color: '#9CA3AF' }}>
              Free forever. No credit card required.
            </p>
          </div>

          {/* 3-step flow illustration */}
          <div className="mt-14 flex flex-col md:flex-row items-center justify-center gap-3 md:gap-0">
            {/* Step 1 */}
            <div
              className="w-full max-w-[200px] text-center p-5"
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #E5E7EB',
                borderRadius: '12px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              }}
            >
              <div
                className="w-10 h-10 mx-auto mb-3 rounded-full flex items-center justify-center"
                style={{ backgroundColor: '#DCFCE7', color: '#0F6E56' }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
              </div>
              <div className="text-xs font-bold tracking-widest mb-1" style={{ color: '#1D9E75' }}>STEP 1</div>
              <div className="font-semibold text-sm" style={{ color: '#111827' }}>Invoice sent</div>
              <div className="text-xs mt-1" style={{ color: '#6B7280' }}>Client gets payment link</div>
            </div>

            {/* Connector */}
            <div className="hidden md:flex items-center px-3" style={{ color: '#D1D5DB' }}>
              <ArrowRight />
            </div>
            <div className="md:hidden flex justify-center py-1">
              <ArrowDown />
            </div>

            {/* Step 2 */}
            <div
              className="w-full max-w-[200px] text-center p-5"
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #E5E7EB',
                borderRadius: '12px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              }}
            >
              <div
                className="w-10 h-10 mx-auto mb-3 rounded-full flex items-center justify-center"
                style={{ backgroundColor: '#DCFCE7', color: '#0F6E56' }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
              <div className="text-xs font-bold tracking-widest mb-1" style={{ color: '#1D9E75' }}>STEP 2</div>
              <div className="font-semibold text-sm" style={{ color: '#111827' }}>Client confirms</div>
              <div className="text-xs mt-1" style={{ color: '#6B7280' }}>Review request auto-sent</div>
            </div>

            {/* Connector */}
            <div className="hidden md:flex items-center px-3" style={{ color: '#D1D5DB' }}>
              <ArrowRight />
            </div>
            <div className="md:hidden flex justify-center py-1">
              <ArrowDown />
            </div>

            {/* Step 3 */}
            <div
              className="w-full max-w-[200px] text-center p-5"
              style={{
                backgroundColor: '#ffffff',
                border: '1.5px solid #1D9E75',
                borderRadius: '12px',
                boxShadow: '0 2px 8px rgba(15,110,86,0.10)',
              }}
            >
              <div
                className="w-10 h-10 mx-auto mb-3 rounded-full flex items-center justify-center"
                style={{ backgroundColor: '#0F6E56', color: '#DCFCE7' }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </div>
              <div className="text-xs font-bold tracking-widest mb-1" style={{ color: '#1D9E75' }}>STEP 3</div>
              <div className="font-semibold text-sm" style={{ color: '#111827' }}>Case study live</div>
              <div className="text-xs mt-1" style={{ color: '#6B7280' }}>Portfolio auto-updated</div>
            </div>
          </div>
        </div>
      </section>

      {/* SOCIAL PROOF BAR — only shown once real verified-review data clears MIN_REVIEWS_TO_SHOW_PROOF */}
      {showProof && stats && (
        <div style={{ borderTop: '1px solid #E5E7EB', borderBottom: '1px solid #E5E7EB', backgroundColor: '#F9FAFB' }}>
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-5 text-sm" style={{ color: '#6B7280' }}>
              <span>
                Trusted by{' '}
                <strong style={{ color: '#111827' }}>{stats.professionalsCount} professionals</strong>
              </span>
              <span className="hidden sm:block" style={{ color: '#D1D5DB' }}>·</span>
              <span className="flex items-center gap-2">
                <StarRating count={5} filled={Math.round(stats.avgRating)} />
                <span>
                  <strong style={{ color: '#111827' }}>{stats.avgRating.toFixed(1)}</strong> from{' '}
                  {stats.reviewsCollected} verified reviews
                </span>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-12 md:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2
            className="text-center font-bold mb-14"
            style={{ fontSize: 'clamp(24px, 4vw, 32px)', color: '#111827' }}
          >
            From invoice to portfolio in 3 steps
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr] gap-6 md:gap-0 items-start">
            {/* Step 1 */}
            <div className="text-center px-4">
              <div
                className="w-14 h-14 mx-auto mb-4 rounded-full flex items-center justify-center"
                style={{ backgroundColor: '#DCFCE7', color: '#0F6E56' }}
              >
                <IconDocument />
              </div>
              <div className="text-xs font-bold tracking-widest mb-2" style={{ color: '#1D9E75' }}>STEP 1</div>
              <h3 className="font-semibold text-lg mb-2" style={{ color: '#111827' }}>
                Send your invoice
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: '#6B7280' }}>
                Create an invoice and send your client a payment link. Track when they open it.
              </p>
            </div>

            {/* Arrow */}
            <div className="hidden md:flex items-center justify-center pt-7 px-4" style={{ color: '#D1D5DB' }}>
              <ArrowRight />
            </div>

            {/* Step 2 */}
            <div className="text-center px-4">
              <div
                className="w-14 h-14 mx-auto mb-4 rounded-full flex items-center justify-center"
                style={{ backgroundColor: '#DCFCE7', color: '#0F6E56' }}
              >
                <IconCheckCircle />
              </div>
              <div className="text-xs font-bold tracking-widest mb-2" style={{ color: '#1D9E75' }}>STEP 2</div>
              <h3 className="font-semibold text-lg mb-2" style={{ color: '#111827' }}>
                Client confirms payment
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: '#6B7280' }}>
                When your client confirms payment, InvoProof automatically sends them a review request.
              </p>
            </div>

            {/* Arrow */}
            <div className="hidden md:flex items-center justify-center pt-7 px-4" style={{ color: '#D1D5DB' }}>
              <ArrowRight />
            </div>

            {/* Step 3 */}
            <div className="text-center px-4">
              <div
                className="w-14 h-14 mx-auto mb-4 rounded-full flex items-center justify-center"
                style={{ backgroundColor: '#0F6E56', color: '#DCFCE7' }}
              >
                <IconStar />
              </div>
              <div className="text-xs font-bold tracking-widest mb-2" style={{ color: '#1D9E75' }}>STEP 3</div>
              <h3 className="font-semibold text-lg mb-2" style={{ color: '#111827' }}>
                Your portfolio updates itself
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: '#6B7280' }}>
                Their review is tied to the real invoice and published as a verified case study on your public profile page.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-12 md:py-20" style={{ backgroundColor: '#F9FAFB' }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2
              className="font-bold mb-3"
              style={{ fontSize: 'clamp(24px, 4vw, 32px)', color: '#111827' }}
            >
              Everything you need
            </h2>
            <p style={{ color: '#6B7280' }}>No bloat. No per-seat pricing. Just the tools that matter.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="p-6 bg-white"
                style={{
                  border: '1px solid #E5E7EB',
                  borderRadius: '12px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                }}
              >
                <h3 className="font-semibold mb-2" style={{ color: '#111827' }}>
                  {f.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: '#6B7280' }}>
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROFILE MOCKUP */}
      <section className="py-12 md:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2
              className="font-bold mb-3"
              style={{ fontSize: 'clamp(24px, 4vw, 32px)', color: '#111827' }}
            >
              Your portfolio. Built automatically.
            </h2>
            <p style={{ color: '#6B7280' }}>
              Every paid and reviewed project becomes a case study on your public profile at{' '}
              <span style={{ color: '#0F6E56', fontWeight: 500 }}>InvoProof.com/yourname</span>
            </p>
          </div>

          {/* Mockup — links through to the real, interactive /demo page */}
          <Link
            href="/demo"
            className="block max-w-2xl mx-auto overflow-hidden"
            style={{
              border: '1px solid #E5E7EB',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              transition: 'box-shadow 150ms, transform 150ms',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'
              e.currentTarget.style.transform = 'translateY(-2px)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)'
              e.currentTarget.style.transform = 'translateY(0)'
            }}
          >
            {/* Browser chrome */}
            <div
              className="flex items-center gap-2 px-4 py-3"
              style={{ backgroundColor: '#F3F4F6', borderBottom: '1px solid #E5E7EB' }}
            >
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: '#FCA5A5' }} />
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: '#FCD34D' }} />
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: '#6EE7B7' }} />
              <span
                className="flex-1 ml-2 text-xs text-center px-3 py-0.5 rounded"
                style={{ backgroundColor: '#E5E7EB', color: '#9CA3AF' }}
              >
                InvoProof.com/alexchen
              </span>
            </div>

            {/* Profile body */}
            <div className="p-6 bg-white">
              {/* Header */}
              <div className="flex items-start gap-4 mb-5">
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
                  style={{ backgroundColor: '#0F6E56' }}
                >
                  AC
                </div>
                <div>
                  <div className="font-bold text-lg leading-tight" style={{ color: '#111827' }}>Alex Chen</div>
                  <div className="text-sm" style={{ color: '#6B7280' }}>Full-Stack Developer & UI Designer</div>
                  <div className="text-sm mt-1" style={{ color: '#9CA3AF' }}>Building clean web products for SaaS teams.</div>
                </div>
              </div>

              {/* Stats pills */}
              <div className="flex flex-wrap gap-2 mb-6">
                {['12 projects', '11 reviews', '⭐ 4.9'].map((stat) => (
                  <span
                    key={stat}
                    className="text-xs font-medium px-3 py-1 rounded-full"
                    style={{ backgroundColor: '#DCFCE7', color: '#15803D' }}
                  >
                    {stat}
                  </span>
                ))}
              </div>

              {/* Case study cards */}
              <div className="flex flex-col gap-4">
                {SAMPLE_CASE_STUDIES.map((cs) => (
                  <div
                    key={cs.type}
                    className="p-4"
                    style={{
                      border: '1px solid #E5E7EB',
                      borderRadius: '12px',
                    }}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="min-w-0">
                        <div className="font-semibold text-sm" style={{ color: '#111827' }}>{cs.type}</div>
                        <div className="text-xs mt-0.5" style={{ color: '#6B7280' }}>{cs.desc}</div>
                      </div>
                      <StarRating count={5} filled={cs.rating} />
                    </div>
                    <div className="flex gap-2 text-xs mb-3" style={{ color: '#9CA3AF' }}>
                      <span>{cs.budget}</span>
                      <span>·</span>
                      <span>{cs.duration}</span>
                    </div>
                    <p className="text-xs italic mb-3" style={{ color: '#6B7280' }}>{cs.review}</p>
                    <span
                      className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1"
                      style={{
                        backgroundColor: '#DCFCE7',
                        color: '#15803D',
                        borderRadius: '6px',
                      }}
                    >
                      ✓ Verified — tied to a paid invoice
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Link>

          <p className="text-center mt-6">
            <Link
              href="/demo"
              className="text-sm font-semibold"
              style={{ color: '#0F6E56' }}
            >
              View live demo →
            </Link>
          </p>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="py-12 md:py-20" style={{ backgroundColor: '#F9FAFB' }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2
            className="text-center font-bold mb-12"
            style={{ fontSize: 'clamp(24px, 4vw, 32px)', color: '#111827' }}
          >
            Simple pricing. No surprises.
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* FREE */}
            <div
              className="p-7 bg-white flex flex-col"
              style={{
                border: '1px solid #E5E7EB',
                borderRadius: '12px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              }}
            >
              <div className="mb-5">
                <div className="font-bold text-lg mb-1" style={{ color: '#111827' }}>Free</div>
                <div className="flex items-baseline gap-1">
                  <span className="font-bold text-4xl" style={{ color: '#111827' }}>$0</span>
                  <span className="text-sm" style={{ color: '#6B7280' }}>/mo</span>
                </div>
                <p className="text-xs mt-2" style={{ color: '#9CA3AF' }}>Forever free, no card needed</p>
              </div>
              <ul className="space-y-2.5 mb-7 flex-1 text-sm" style={{ color: '#6B7280' }}>
                {['3 invoices', 'Public profile page', '3 case studies', 'PDF downloads', 'Invoice status tracking'].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-0.5 flex-shrink-0" style={{ color: '#0F6E56' }}>✓</span>
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className="block text-center py-3 text-sm font-semibold"
                style={{
                  color: '#0F6E56',
                  border: '1.5px solid #0F6E56',
                  borderRadius: '8px',
                  transition: 'background-color 150ms',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F0FDF9')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                Get started free
              </Link>
            </div>

            {/* PRO MONTHLY */}
            <div
              className="p-7 bg-white flex flex-col relative"
              style={{
                border: '2px solid #0F6E56',
                borderRadius: '12px',
                boxShadow: '0 4px 16px rgba(15,110,86,0.13)',
              }}
            >
              <div
                className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 text-xs font-semibold rounded-full"
                style={{ backgroundColor: '#0F6E56', color: '#fff' }}
              >
                Most popular
              </div>
              <div className="mb-5">
                <div className="font-bold text-lg mb-1" style={{ color: '#111827' }}>Pro</div>
                <div className="flex items-baseline gap-1">
                  <span className="font-bold text-4xl" style={{ color: '#111827' }}>$9</span>
                  <span className="text-sm" style={{ color: '#6B7280' }}>/mo</span>
                </div>
                <p className="text-xs mt-2" style={{ color: '#9CA3AF' }}>Billed monthly, cancel anytime</p>
              </div>
              <ul className="space-y-2.5 mb-7 flex-1 text-sm" style={{ color: '#6B7280' }}>
                {['Unlimited invoices', 'Unlimited case studies', 'Invoice-verified reviews', 'Full status tracker', 'PDF downloads'].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-0.5 flex-shrink-0" style={{ color: '#0F6E56' }}>✓</span>
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className="block text-center py-3 text-sm font-semibold text-white"
                style={{
                  backgroundColor: '#0F6E56',
                  borderRadius: '8px',
                  transition: 'opacity 150ms',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.88')}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
              >
                Get started with Pro
              </Link>
            </div>

            {/* PRO LIFETIME */}
            <div
              className="p-7 bg-white flex flex-col relative"
              style={{
                border: '1px solid #E5E7EB',
                borderRadius: '12px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              }}
            >
              <div className="mb-5">
                <div className="font-bold text-lg mb-1" style={{ color: '#111827' }}>Pro Lifetime</div>
                <div className="flex items-baseline gap-1">
                  <span className="font-bold text-4xl" style={{ color: '#111827' }}>$49</span>
                  <span className="text-sm" style={{ color: '#6B7280' }}>one-time</span>
                </div>
                <p className="text-xs mt-2" style={{ color: '#9CA3AF' }}>Pay once, use forever</p>
              </div>
              <ul className="space-y-2.5 mb-7 flex-1 text-sm" style={{ color: '#6B7280' }}>
                {['Unlimited invoices', 'Unlimited case studies', 'Invoice-verified reviews', 'Full status tracker', 'PDF downloads'].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-0.5 flex-shrink-0" style={{ color: '#0F6E56' }}>✓</span>
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className="block text-center py-3 text-sm font-semibold"
                style={{
                  color: '#0F6E56',
                  border: '1.5px solid #0F6E56',
                  borderRadius: '8px',
                  transition: 'background-color 150ms',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F0FDF9')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                Get started with Pro Lifetime
              </Link>
            </div>
          </div>

          <p className="text-center mt-7 text-sm" style={{ color: '#6B7280' }}>
            All plans available now. Start free, upgrade whenever you&apos;re ready.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-12 md:py-20">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2
            className="text-center font-bold mb-10"
            style={{ fontSize: 'clamp(24px, 4vw, 32px)', color: '#111827' }}
          >
            Common questions
          </h2>

          <div className="flex flex-col gap-3">
            {FAQS.map((faq, idx) => (
              <div
                key={idx}
                style={{
                  border: '1px solid #E5E7EB',
                  borderRadius: '12px',
                  overflow: 'hidden',
                }}
              >
                <button
                  className="w-full text-left flex items-start justify-between gap-4 px-5 py-4 font-medium text-sm"
                  style={{
                    color: '#111827',
                    backgroundColor: openFaq === idx ? '#F9FAFB' : '#ffffff',
                    transition: 'background-color 150ms',
                  }}
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  aria-expanded={openFaq === idx}
                >
                  <span>{faq.q}</span>
                  <span
                    className="flex-shrink-0 mt-0.5"
                    style={{
                      transition: 'transform 200ms',
                      transform: openFaq === idx ? 'rotate(180deg)' : 'rotate(0deg)',
                      color: '#6B7280',
                    }}
                  >
                    <IconChevronDown />
                  </span>
                </button>

                {openFaq === idx && (
                  <div
                    className="px-5 pt-3 pb-5 text-sm leading-relaxed"
                    style={{ color: '#6B7280', borderTop: '1px solid #E5E7EB' }}
                  >
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-12 md:py-20" style={{ backgroundColor: '#F9FAFB' }}>
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2
            className="font-bold mb-3"
            style={{ fontSize: 'clamp(24px, 4vw, 32px)', color: '#111827' }}
          >
            Start building proof today.
          </h2>
          <p className="mb-9" style={{ color: '#6B7280' }}>
            Free forever. Takes 2 minutes to set up.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-8">
            <Link
              href="/signup"
              className="px-7 py-3.5 text-base font-semibold text-white text-center"
              style={{
                backgroundColor: '#0F6E56',
                borderRadius: '8px',
                transition: 'opacity 150ms',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.88')}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
            >
              Create your free account →
            </Link>
            <Link
              href="/demo"
              className="px-7 py-3.5 text-base font-semibold text-center"
              style={{
                color: '#0F6E56',
                border: '1.5px solid #0F6E56',
                borderRadius: '8px',
                backgroundColor: 'transparent',
                transition: 'background-color 150ms',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F0FDF9')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              See a sample profile →
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-8 text-sm" style={{ color: '#9CA3AF' }}>
            <span>✓ No credit card required</span>
            <span>✓ Free forever for solo</span>
            <span>✓ Cancel anytime</span>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-8" style={{ borderTop: '1px solid #E5E7EB' }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-5">
            <div className="text-center md:text-left">
              <Logo size="sm" />
              <div className="text-sm mt-1" style={{ color: '#9CA3AF' }}>Invoice. Track. Prove.</div>
            </div>

            <nav className="flex flex-wrap justify-center gap-5 text-sm" style={{ color: '#6B7280' }}>
              {[
                { label: 'Features', href: '#features' },
                { label: 'Pricing', href: '#pricing' },
                { label: 'FAQ', href: '#faq' },
                { label: 'Privacy', href: '/privacy' },
                { label: 'Terms', href: '/terms' },
              ].map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  style={{ transition: 'color 150ms' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#111827')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#6B7280')}
                >
                  {l.label}
                </a>
              ))}
            </nav>

            <div className="text-sm" style={{ color: '#9CA3AF' }}>
              © 2026 InvoProof. Built for independent professionals.
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

