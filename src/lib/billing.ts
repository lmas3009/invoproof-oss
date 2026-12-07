// Server-side only: reads non-public env vars, which are undefined in client bundles.
//
// Billing (Polar.sh) and free-plan limits are opt-in. A self-hosted instance
// with no Polar credentials gets unlimited usage for every user, no upgrade
// prompts, and the checkout/webhook routes return 404.
//
// Billing turns on only when the access token, the webhook secret, and at
// least one product ID are all set: a half-configured setup would show
// upgrade buttons that can't actually complete a purchase.

export const FREE_INVOICE_LIMIT = 3
export const FREE_CASE_STUDY_LIMIT = 3

export function isBillingEnabled(): boolean {
  return Boolean(
    process.env.POLAR_ACCESS_TOKEN &&
      process.env.POLAR_WEBHOOK_SECRET &&
      (process.env.POLAR_PRODUCT_ID_PRO_MONTHLY || process.env.POLAR_PRODUCT_ID_PRO_LIFETIME)
  )
}

/** True when free-plan limits apply to this user. */
export function isLimited(plan: string | null | undefined): boolean {
  return isBillingEnabled() && (plan ?? 'free') === 'free'
}
