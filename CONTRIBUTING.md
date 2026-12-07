# Contributing to InvoProof

Thanks for helping out! Bug reports, fixes, and features are all welcome.

- **Bugs and ideas:** open an issue.
- **Security problems:** don't open an issue. See [SECURITY.md](./SECURITY.md).
- **Pull requests:** keep them focused. For anything bigger than a small fix, open an issue first so we can agree on the approach.

## Local setup

Follow [Self-hosting](./README.md#self-hosting) in the README. A free Supabase project and a Resend account are enough for development. Leave the Polar variables empty unless you're working on billing.

Before opening a PR, run:

```bash
npm run lint
npx tsc --noEmit
```

## Things to know about this codebase

### Next.js 16
Some conventions differ from older Next.js versions. In particular, middleware lives in `src/proxy.ts` and exports `proxy()`, not `middleware()`. When in doubt, check the docs bundled in `node_modules/next/dist/docs/`.

### Two Supabase clients
- `src/lib/supabase/server.ts` uses the signed-in user's session and respects Row Level Security. Use it by default.
- `src/lib/supabase/admin.ts` uses the service role and **bypasses RLS**. Use it only when the user isn't the one acting (public token pages, webhooks), or to write server-owned columns after you've checked ownership yourself (`.eq('user_id', user.id)`).

### Don't trust server actions alone
The Supabase anon key and the user's session token are both in the browser, so anything the database allows, a user can do with a hand-written API call, skipping your server action. That's why:
- Server-owned columns (`users.plan`, `invoices.status`, tokens, lifecycle timestamps) aren't writable by the `authenticated` role. Write them via the admin client.
- Inserts that enforce a business rule (free-plan limits) go through the admin client after the check.
- If you add a column users should edit, add it to the column `GRANT` in your migration.
- If a client-supplied ID points at another table (e.g. `clientId`), verify the caller owns that row before using it.

### Status changes must be atomic
Never read a status and then write it. Put the precondition in the update and check that a row actually changed:

```ts
const { data } = await supabaseAdmin
  .from('invoices')
  .update({ status: 'paid' })
  .eq('id', id)
  .in('status', ['sent', 'viewed'])
  .select('id')
if (!data?.length) return Response.json({ error: 'Already confirmed' }, { status: 409 })
```

### Client data is encrypted
Client `name`, `email`, and `company` are AES-256-GCM encrypted at rest (`src/lib/crypto.ts`). Always `encrypt()` on write and `decrypt()` / `decryptClient()` on read. Never sort or filter on those columns in SQL; sort after decrypting.

### Escape everything in emails
Every user-supplied value in an email template (`src/lib/email.ts`) must go through `escHtml()`.

### Nothing deployment-specific in code
The same code runs every deployment, so anything specific to one (URLs, analytics IDs, billing) comes from env vars and must work when unset:
- Use `APP_URL` / `APP_HOST` from `src/lib/app-url.ts`. Never hardcode a domain.
- Gate plan limits with `isLimited(plan)` from `src/lib/billing.ts`, never with `plan === 'free'`. With billing off, nobody is limited.
- New env vars go in `.env.example` with a comment.

### Database changes
- Add a **new** file in `supabase/migrations/` (next number in sequence). Never edit an old migration.
- Update `supabase/schema.sql` to match, so fresh installs get the same result.
- Brand colors are Tailwind tokens in `src/app/globals.css` (`bg-brand`, `text-brand`, …). Use those, not raw palette colors.

## License

By contributing, you agree your contributions are licensed under the [MIT License](./LICENSE).
