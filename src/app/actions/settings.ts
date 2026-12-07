'use server'

import { revalidatePath } from 'next/cache'
import { updateSettings as dbUpdateSettings } from '@/lib/data'
import { CURRENCIES, TEMPLATE_VALUES, str, isEmail, num, oneOf, isValidLogo, MAX_LOGO_BYTES } from './validate'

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
    logo: typeof d.logo === 'string' ? d.logo : '',
    bank_name: str(d.bank_name, 200),
    account_name: str(d.account_name, 200),
    account_number: str(d.account_number, 64),
    swift_bic: str(d.swift_bic, 32),
    routing_code: str(d.routing_code, 64),
    default_template: oneOf(d.default_template, TEMPLATE_VALUES),
    default_tax_rate: num(d.default_tax_rate ?? 0, 0, 100),
  }
  if (settings.email && !isEmail(settings.email)) return { error: 'Please enter a valid email address.' }
  if (settings.logo && !isValidLogo(settings.logo)) {
    return { error: `Logo must be a PNG or JPEG under ${MAX_LOGO_BYTES / 1024} KB.` }
  }
  if (!settings.default_template) return { error: 'Unknown template.' }
  if (settings.default_tax_rate === null) return { error: 'Tax rate must be between 0 and 100%.' }
  if (!(CURRENCIES as readonly string[]).includes(settings.default_currency)) {
    return { error: 'Unsupported currency.' }
  }

  dbUpdateSettings({
    ...settings,
    default_template: settings.default_template,
    default_tax_rate: settings.default_tax_rate,
  })
  revalidatePath('/', 'layout')
  return { success: true }
}
