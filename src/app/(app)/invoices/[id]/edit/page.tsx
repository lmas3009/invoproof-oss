import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { NewInvoiceForm } from '@/components/NewInvoiceForm'
import { decryptClient } from '@/lib/crypto'

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditInvoicePage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: invoice }, { data: rawItems }, { data: rawClients }] = await Promise.all([
    supabase
      .from('invoices')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single(),
    supabase
      .from('invoice_items')
      .select('description, quantity, unit_price, amount')
      .eq('invoice_id', id),
    supabase
      .from('clients')
      .select('id, name, email, company')
      .eq('user_id', user.id),
  ])

  if (!invoice) notFound()
  if (invoice.status !== 'draft') redirect(`/invoices/${id}`)

  const clients = (rawClients ?? []).map(decryptClient).sort((a, b) => a.name.localeCompare(b.name))

  const initialData = {
    clientId: invoice.client_id,
    invoiceNumber: invoice.invoice_number,
    subject: invoice.subject ?? '',
    issueDate: invoice.issue_date,
    dueDate: invoice.due_date ?? '',
    currency: invoice.currency ?? 'USD',
    notes: invoice.notes ?? '',
    termsAndConditions: invoice.terms_and_conditions ?? '',
    additionalInfo: invoice.additional_info ?? '',
    contactDetails: invoice.contact_details ?? '',
  }

  const initialItems = (rawItems ?? []).map((item) => ({
    description: item.description,
    quantity: Number(item.quantity),
    unitPrice: Number(item.unit_price),
    isSimple: false,
  }))

  return (
    <NewInvoiceForm
      clients={clients}
      defaultInvoiceNumber={invoice.invoice_number}
      invoiceId={id}
      initialData={initialData}
      initialItems={initialItems}
    />
  )
}
