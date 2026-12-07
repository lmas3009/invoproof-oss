'use server'

import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { SignupSchema, LoginSchema, FormState } from '@/lib/definitions'

export async function signInWithGoogle() {
  const supabase = await createClient()
  const headersList = await headers()
  const host = headersList.get('host') ?? 'localhost:3000'
  const protocol = host.startsWith('localhost') || host.startsWith('127.') ? 'http' : 'https'
  const origin = `${protocol}://${host}`

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${origin}/api/auth/callback`,
    },
  })

  if (error || !data.url) {
    return { error: error?.message ?? 'OAuth initialization failed' }
  }

  redirect(data.url)
}

export async function signUp(state: FormState, formData: FormData): Promise<FormState> {
  const validatedFields = SignupSchema.safeParse({
    full_name: formData.get('full_name'),
    username: formData.get('username'),
    email: formData.get('email'),
    password: formData.get('password'),
  })

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors }
  }

  const { full_name, username, email, password } = validatedFields.data

  const supabase = await createClient()

  // Availability check needs to read other users' rows, which the
  // owner-only "users_own_read" RLS policy blocks for the session client.
  const { data: existingUser } = await supabaseAdmin
    .from('users')
    .select('id')
    .eq('username', username)
    .maybeSingle()

  if (existingUser) {
    return { errors: { username: ['This username is already taken.'] } }
  }

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name, username } },
  })

  if (error) return { message: error.message }

  return { success: true, email }
}

export async function signIn(state: FormState, formData: FormData): Promise<FormState> {
  const validatedFields = LoginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  })

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors }
  }

  const { email, password } = validatedFields.data

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) return { message: 'Invalid email or password.' }

  redirect('/dashboard')
}

export async function saveUsername(
  _prev: { error?: string } | undefined,
  formData: FormData
): Promise<{ error?: string }> {
  const username = ((formData.get('username') as string) ?? '').trim().toLowerCase()

  if (username.length < 3) return { error: 'Username must be at least 3 characters.' }
  if (username.length > 30) return { error: 'Username must be at most 30 characters.' }
  if (!/^[a-z0-9-]+$/.test(username))
    return { error: 'Only lowercase letters, numbers, and hyphens allowed.' }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  // Availability check needs to read other users' rows, which the
  // owner-only "users_own_read" RLS policy blocks for the session client.
  const { data: existing } = await supabaseAdmin
    .from('users')
    .select('id')
    .eq('username', username)
    .maybeSingle()
  if (existing) return { error: 'That username is already taken.' }

  const { error } = await supabase.from('users').update({ username }).eq('id', user.id)

  if (error) return { error: error.message }

  redirect('/dashboard')
}

export async function updateUsername(
  newUsername: string
): Promise<{ error?: string; success?: true }> {
  const username = newUsername.trim().toLowerCase()

  if (username.length < 3) return { error: 'Username must be at least 3 characters.' }
  if (username.length > 30) return { error: 'Username must be at most 30 characters.' }
  if (!/^[a-z0-9-]+$/.test(username))
    return { error: 'Only lowercase letters, numbers, and hyphens allowed.' }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  // Availability check needs to read other users' rows, which the
  // owner-only "users_own_read" RLS policy blocks for the session client.
  const { data: existing } = await supabaseAdmin
    .from('users')
    .select('id')
    .eq('username', username)
    .neq('id', user.id)
    .maybeSingle()
  if (existing) return { error: 'That username is already taken.' }

  const { error } = await supabase.from('users').update({ username }).eq('id', user.id)
  if (error) return { error: error.message }

  const { revalidatePath } = await import('next/cache')
  revalidatePath('/profile')

  return { success: true }
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

export async function deactivateAccount(): Promise<{ error: string } | never> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  // Delete in dependency order to avoid FK violations on databases where the
  // cascade constraints haven't been updated yet (migration 009).
  const { data: invoices } = await supabaseAdmin
    .from('invoices')
    .select('id')
    .eq('user_id', user.id)

  const invoiceIds = (invoices ?? []).map((i: { id: string }) => i.id)

  if (invoiceIds.length > 0) {
    // case_studies.review_id → reviews (no cascade before migration 009)
    await supabaseAdmin.from('case_studies').delete().eq('user_id', user.id)
    // reviews.client_id → clients (no cascade before migration 009)
    await supabaseAdmin.from('reviews').delete().in('invoice_id', invoiceIds)
  }

  const { error } = await supabaseAdmin.auth.admin.deleteUser(user.id)
  if (error) return { error: error.message }

  await supabase.auth.signOut()
  redirect('/login')
}
