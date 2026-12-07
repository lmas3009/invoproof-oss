'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import {
  createClient as dbCreateClient,
  updateClient as dbUpdateClient,
  deleteClient as dbDeleteClient,
  countInvoicesForClient,
  type Client,
} from '@/lib/data'
import { str, isEmail } from './validate'

type Result = { id: string } | { error: string }

function parseClient(data: unknown): Omit<Client, 'id'> | { error: string } {
  if (!data || typeof data !== 'object') return { error: 'Invalid request' }
  const d = data as Record<string, unknown>
  const client = {
    name: str(d.name, 200),
    company: str(d.company, 200),
    email: str(d.email, 320),
    phone: str(d.phone, 50),
    address: str(d.address, 1000),
  }
  if (!client.name) return { error: 'Name is required.' }
  if (client.email && !isEmail(client.email)) return { error: 'Please enter a valid email address.' }
  return client
}

export async function createClient(data: unknown): Promise<Result> {
  const parsed = parseClient(data)
  if ('error' in parsed) return parsed
  const id = dbCreateClient(parsed)
  revalidatePath('/clients')
  revalidatePath('/invoices/new')
  return { id }
}

export async function updateClient(clientId: string, data: unknown): Promise<Result> {
  const parsed = parseClient(data)
  if ('error' in parsed) return parsed
  const id = str(clientId, 64)
  if (!dbUpdateClient(id, parsed)) return { error: 'Client not found.' }
  revalidatePath('/clients')
  revalidatePath('/invoices', 'layout')
  return { id }
}

export async function deleteClient(clientId: string): Promise<{ error: string } | never> {
  const id = str(clientId, 64)
  const count = countInvoicesForClient(id)
  if (count > 0) {
    return {
      error: `This client has ${count} invoice${count === 1 ? '' : 's'}. Delete ${count === 1 ? 'it' : 'them'} first.`,
    }
  }
  dbDeleteClient(id)
  revalidatePath('/clients')
  redirect('/clients')
}
