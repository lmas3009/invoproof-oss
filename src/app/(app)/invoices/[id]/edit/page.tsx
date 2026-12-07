import { notFound } from 'next/navigation'
import { getInvoice, listClients } from '@/lib/data'
import { NewInvoiceForm } from '@/components/NewInvoiceForm'

export const metadata = { title: 'Edit invoice' }

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditInvoicePage({ params }: Props) {
  const { id } = await params
  const found = getInvoice(id)
  if (!found) notFound()

  const { invoice, items } = found

  return (
    <NewInvoiceForm
      clients={listClients()}
      defaultInvoiceNumber={invoice.invoice_number}
      invoiceId={id}
      initialData={{
        clientId: invoice.client_id,
        invoiceNumber: invoice.invoice_number,
        subject: invoice.subject ?? '',
        issueDate: invoice.issue_date,
        dueDate: invoice.due_date ?? '',
        currency: invoice.currency,
        notes: invoice.notes ?? '',
        termsAndConditions: invoice.terms_and_conditions ?? '',
        additionalInfo: invoice.additional_info ?? '',
        contactDetails: invoice.contact_details ?? '',
      }}
      initialItems={items.map((item) => ({
        description: item.description,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unit_price),
        isSimple: false,
      }))}
    />
  )
}
