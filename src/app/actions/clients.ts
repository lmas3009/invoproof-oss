'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { encryptClient } from '@/lib/crypto'

export async function createClient_action(data: {
  name: string
  email: string
  company?: string
}): Promise<{ id: string } | { error: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const encrypted = encryptClient({ name: data.name, email: data.email, company: data.company })

  const { data: client, error } = await supabase
    .from('clients')
    .insert({
      user_id: user.id,
      ...encrypted,
    })
    .select('id')
    .single()

  if (error || !client) return { error: error?.message ?? 'Failed to create client' }

  revalidatePath('/clients')
  revalidatePath('/invoices/new')
  return { id: client.id }
}

export async function updateClient_action(
  clientId: string,
  data: { name: string; email: string; company?: string }
): Promise<{ id: string } | { error: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const encrypted = encryptClient({ name: data.name, email: data.email, company: data.company })

  const { error } = await supabase
    .from('clients')
    .update(encrypted)
    .eq('id', clientId)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/clients')
  revalidatePath('/invoices/new')
  return { id: clientId }
}
