// Public base URL of this deployment. Safe to import from client components —
// NEXT_PUBLIC_* values are inlined at build time.
//
// Self-hosters MUST set NEXT_PUBLIC_APP_URL in production: it's used to build
// every link in outgoing emails (invoice links, review links), so the
// localhost fallback is only meant for local development.
export const APP_URL = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/+$/, '')

/** Host part of APP_URL, e.g. "www.invoproof.com" — used for display text like "yourdomain.com/username". */
export const APP_HOST = new URL(APP_URL).host.replace(/^www\./, '')
