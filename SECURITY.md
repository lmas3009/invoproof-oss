# Security Policy

## Reporting a vulnerability

Please **do not open a public GitHub issue** for security problems.

Report vulnerabilities privately through GitHub's
[private vulnerability reporting](../../security/advisories/new) for this repository.
Include steps to reproduce and the impact you see. We'll acknowledge the report
and keep you updated while we work on a fix.

## Scope

In scope: this codebase, i.e. the Next.js app, its API routes and server actions,
and the Supabase schema, RLS policies, and migrations in `supabase/`.

Out of scope: the security of your own deployment's infrastructure (hosting,
Supabase project settings, leaked environment variables), and third-party
services (Supabase, Resend, Polar).

## Self-hosting checklist

- Keep `SUPABASE_SERVICE_ROLE_KEY` and `ENCRYPTION_KEY` server-side only. Never prefix them with `NEXT_PUBLIC_`.
- Apply **every** migration in `supabase/migrations/` in order. Migrations 010 and 011 close real data-exposure and privilege issues.
- Back up `ENCRYPTION_KEY`. Client records can't be decrypted without it.
- Add rate limiting in front of `/api/invoice/*`, `/api/review/*`, and `/api/webhooks/*` (for example Vercel, Cloudflare, or Upstash).
