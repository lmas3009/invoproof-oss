// Shared input checks for server actions. Server actions are public HTTP
// endpoints, so never trust the shape of what the browser sends.

export const CURRENCIES = ['USD', 'INR'] as const

export function str(value: unknown, max: number): string {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, max)
}

export function optStr(value: unknown, max: number): string | null {
  const s = str(value, max)
  return s ? s : null
}

export function isDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value))
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}
