import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { OnboardingForm } from '@/components/OnboardingForm'
import { Logo } from '@/components/Logo'

export default async function OnboardingPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('users')
    .select('username')
    .eq('id', user.id)
    .single()

  if (profile?.username) redirect('/dashboard')

  const displayName =
    (user.user_metadata?.full_name as string | undefined) ??
    (user.user_metadata?.name as string | undefined) ??
    ''
  const firstName = displayName.split(' ')[0]

  return (
    <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
      <div className="mb-8">
        <Logo size="md" className="mb-6" />
        <h1 className="text-2xl font-bold text-gray-900">One last thing</h1>
        <p className="text-gray-500 mt-1 text-sm">
          {firstName ? `Welcome, ${firstName}! ` : ''}Choose your public profile URL.
        </p>
      </div>
      <OnboardingForm />
    </div>
  )
}
