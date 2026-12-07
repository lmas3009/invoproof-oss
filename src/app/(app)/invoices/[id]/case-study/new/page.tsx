import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { CaseStudyForm } from '@/components/CaseStudyForm'
import { decrypt } from '@/lib/crypto'

interface Props {
  params: Promise<{ id: string }>
}

export default async function NewCaseStudyPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: invoice } = await supabase
    .from('invoices')
    .select('id, status, client_id, clients(name)')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!invoice) notFound()
  if (invoice.status !== 'review_received') redirect(`/invoices/${id}`)

  // Redirect if case study already exists
  const { data: existing } = await supabase
    .from('case_studies')
    .select('id')
    .eq('invoice_id', id)
    .maybeSingle()

  if (existing) redirect(`/invoices/${id}`)

  const rawClient = invoice.clients
  const client = (Array.isArray(rawClient) ? rawClient[0] : rawClient) as { name: string } | null
  const clientName = client?.name ? decrypt(client.name) : 'Your client'

  return <CaseStudyForm invoiceId={id} clientName={clientName} />
}
