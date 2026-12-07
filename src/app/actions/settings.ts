'use server'

import { revalidatePath } from 'next/cache'
import { updateSettings as dbUpdateSettings } from '@/lib/data'
import { CURRENCIES, str, isEmail } from './validate'

export async function updateSettings(data: unknown): Promise<{ success: true } | { error: string }> {
  if (!data || typeof data !== 'object') return { error: 'Invalid request' }
  const d = data as Record<string, unknown>

  const settings = {
    name: str(d.name, 200),
    business_name: str(d.business_name, 200),
    email: str(d.email, 320),
    phone: str(d.phone, 50),
    address: str(d.address, 1000),
    default_currency: str(d.default_currency, 3),
  }
  if (settings.email && !isEmail(settings.email)) return { error: 'Please enter a valid email address.' }
  if (!(CURRENCIES as readonly string[]).includes(settings.default_currency)) {
    return { error: 'Unsupported currency.' }
  }

  dbUpdateSettings(settings)
  revalidatePath('/', 'layout')
  return { success: true }
}
