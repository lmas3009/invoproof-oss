import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { signOut } from '@/app/actions/auth'
import { Logo } from '@/components/Logo'
import { MobileNav } from '@/components/MobileNav'

const navLinks = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/invoices', label: 'Invoices' },
  { href: '/clients', label: 'Clients' },
  { href: '/profile', label: 'Settings' },
]

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('users').select('username').eq('id', user.id).single()
  if (!profile?.username) redirect('/onboarding')

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      <MobileNav navLinks={navLinks} signOutAction={signOut} />

      <aside className="hidden md:flex w-56 bg-white border-r border-gray-200 flex-col shrink-0 sticky top-0 h-screen">
        <div className="px-6 py-5 border-b border-gray-100">
          <Logo size="sm" />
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
        <div className="px-3 py-4 border-t border-gray-100">
          <form action={signOut}>
            <button
              type="submit"
              className="w-full text-left px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors"
            >
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <main className="flex-1 overflow-auto min-w-0">{children}</main>
    </div>
  )
}
