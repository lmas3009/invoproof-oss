// Shared input checks for server actions. Server actions are public HTTP
// endpoints, so never trust the shape of what the browser sends.

export const CURRENCIES = ['USD', 'INR'] as const
export const TEMPLATE_VALUES = ['minimal', 'classic'] as const
export const TITLE_VALUES = ['invoice', 'proforma'] as const

/** A finite number in [min, max], or null. */
export function num(value: unknown, min: number, max: number): number | null {
  const n = typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN
  return Number.isFinite(n) && n >= min && n <= max ? n : null
}

export function oneOf<T extends string>(value: unknown, allowed: readonly T[]): T | null {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : null
}

// Logos are stored inline as data URLs. Only PNG/JPEG (what the PDF renderer
// supports), base64-encoded, and size-capped. SVG is rejected because it can
// carry scripts.
export const MAX_LOGO_BYTES = 300 * 1024
const LOGO_RE = /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/]+={0,2})$/

export function isValidLogo(value: string): boolean {
  const m = LOGO_RE.exec(value)
  if (!m) return false
  const bytes = Math.floor((m[2].length * 3) / 4)
  return bytes > 0 && bytes <= MAX_LOGO_BYTES
}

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
