import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { decryptClient } from '@/lib/crypto'
import { NewClientForm } from '@/components/NewClientForm'

export default async function EditClientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: raw } = await supabase
    .from('clients')
    .select('id, name, email, company')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!raw) notFound()

  const client = decryptClient(raw)

  return (
    <NewClientForm
      clientId={client.id}
      initialData={{ name: client.name, email: client.email ?? '', company: client.company }}
    />
  )
}
