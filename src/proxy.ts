import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// There's no login, so every request must come from this computer, addressed
// to a loopback hostname.
//
// Binding to 127.0.0.1 (see package.json) keeps other machines out. This check
// covers the remaining hole, DNS rebinding: a malicious website points its own
// domain at 127.0.0.1, so your browser treats the app as same-origin with that
// site and lets it read pages and call server actions. In that attack the Host
// header is the attacker's domain, so rejecting non-loopback hosts stops it.
const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]'])

function hostname(hostHeader: string): string {
  const host = hostHeader.trim().toLowerCase()
  if (host.startsWith('[')) return host.slice(0, host.indexOf(']') + 1) // IPv6 literal
  return host.split(':')[0]
}

export function proxy(request: NextRequest) {
  if (!LOOPBACK_HOSTS.has(hostname(request.headers.get('host') ?? ''))) {
    return new NextResponse('InvoProof only accepts requests to localhost / 127.0.0.1.', { status: 403 })
  }
  return NextResponse.next()
}

export const config = {
  matcher: '/:path*',
}
