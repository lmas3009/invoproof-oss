import Link from 'next/link'
import { Logo } from '@/components/Logo'
import { MobileNav } from '@/components/MobileNav'

// Every page reads the local SQLite database, so never prerender at build time.
export const dynamic = 'force-dynamic'

const navLinks = [
  { href: '/invoices', label: 'Invoices' },
  { href: '/clients', label: 'Clients' },
  { href: '/settings', label: 'Settings' },
]

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      <MobileNav navLinks={navLinks} />

      <aside className="hidden md:flex w-56 bg-white border-r border-gray-200 flex-col shrink-0 sticky top-0 h-screen">
        <div className="px-6 py-5 border-b border-gray-100">
          <Link href="/invoices">
            <Logo size="sm" />
          </Link>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex items-center px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-brand-hover hover:text-brand transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>

      <main className="flex-1 overflow-auto min-w-0">{children}</main>
    </div>
  )
}
