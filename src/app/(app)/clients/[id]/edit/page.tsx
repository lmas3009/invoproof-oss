import { notFound } from 'next/navigation'
import { getClient } from '@/lib/data'
import { NewClientForm } from '@/components/NewClientForm'
import { DeleteButton } from '@/components/DeleteButton'
import { deleteClient } from '@/app/actions/clients'

export const metadata = { title: 'Edit client' }

export default async function EditClientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const client = getClient(id)
  if (!client) notFound()

  return (
    <div>
      <NewClientForm
        clientId={client.id}
        initialData={{ name: client.name, company: client.company, email: client.email, phone: client.phone, address: client.address }}
      />
      <div className="px-4 sm:px-8 pb-8 max-w-xl">
        <DeleteButton
          action={deleteClient.bind(null, id)}
          label="Delete client"
          confirmText="Delete this client permanently?"
        />
      </div>
    </div>
  )
}
