# InvoProof

Invoicing + social proof for independent professionals. Create invoices, send them to clients, collect payment confirmations and verified reviews, then publish case studies on a public profile page.

**Two ways to use it:**

- **Hosted:** sign up at [invoproof.com](https://www.invoproof.com). Free for 3 invoices, Pro for unlimited.
- **Self-hosted:** run your own copy from this repo, free and unlimited, under the [MIT license](./LICENSE). See [Self-hosting](#self-hosting) below.

## Stack

- **Next.js 16** (App Router). Note the renamed middleware convention: `src/proxy.ts`, not `middleware.ts`.
- **Supabase**: Postgres + Auth (Google OAuth only)
- **Tailwind CSS v4**
- **Resend**: transactional email
- **Polar.sh**: optional Pro plan billing (no Stripe)
- **@react-pdf/renderer**: invoice PDFs

For conventions and the security model, see **[CONTRIBUTING.md](./CONTRIBUTING.md)**.

## Self-hosting

You need: Node.js 20+, a [Supabase](https://supabase.com) project (the free tier works), a [Resend](https://resend.com) account with a verified sending domain, and a Google Cloud OAuth client.

1. **Clone and install**
   ```bash
   git clone https://github.com/lmas3009/invoproof-oss.git
   cd invoproof-oss
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env.local
   ```
   Fill in the required values. Every variable is documented inline in [`.env.example`](./.env.example). Generate `ENCRYPTION_KEY` with:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
   Back this key up. Client records can't be decrypted without it.

3. **Set up the database** in the Supabase SQL editor:
   - New project: run `supabase/schema.sql`.
   - Upgrading an existing database: apply every file in `supabase/migrations/` **in order**.

4. **Enable Google sign-in**: in Supabase, go to Authentication → Providers → Google and add your Google OAuth client ID and secret. In Google Cloud, the authorized redirect URI is `https://<project>.supabase.co/auth/v1/callback`. Then add `<NEXT_PUBLIC_APP_URL>/api/auth/callback` under Supabase → Authentication → URL Configuration → Redirect URLs.

5. **Run**
   ```bash
   npm run dev      # http://localhost:3000
   # or for production:
   npm run build && npm start
   ```
   It deploys to Vercel or any host that runs Next.js. Set `NEXT_PUBLIC_APP_URL` to your public URL, because every link in outgoing emails is built from it.

### Billing is off by default

With no Polar variables set, **every user gets unlimited invoices and case studies**, upgrade prompts are hidden, and `/api/checkout` and `/api/webhooks/polar` return 404. To charge your own users, fill in the Polar variables in `.env.local` and register `<NEXT_PUBLIC_APP_URL>/api/webhooks/polar` as the webhook endpoint in your Polar dashboard. Billing only turns on when the access token, webhook secret, and at least one product ID are all set.

Analytics (GA4, Google Ads), Google Search Console verification, and Crisp chat are also optional and each one is off unless its variable is set.

## Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](./CONTRIBUTING.md) first. It covers local setup and the security rules every change needs to follow.

Found a security issue? Please report it privately. See [SECURITY.md](./SECURITY.md).

## License

[MIT](./LICENSE)
