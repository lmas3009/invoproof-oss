import { Polar } from '@polar-sh/sdk'
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { APP_URL } from '@/lib/app-url'
import { isBillingEnabled } from '@/lib/billing'

const ALLOWED_PRODUCT_IDS = [
  process.env.POLAR_PRODUCT_ID_PRO_MONTHLY,
  process.env.POLAR_PRODUCT_ID_PRO_LIFETIME,
].filter((id): id is string => Boolean(id))

const polar = new Polar({
  accessToken: process.env.POLAR_ACCESS_TOKEN,
  server: process.env.POLAR_SERVER === 'production' ? 'production' : 'sandbox',
})

// Builds the Polar checkout itself, rather than delegating to @polar-sh/nextjs's
// Checkout() route handler, because that handler trusts customerExternalId and
// customerEmail straight from the query string with no session check — anyone
// could link a purchase (and the plan upgrade the webhook applies from it) to
// an arbitrary account. customerExternalId/customerEmail are derived from the
// authenticated session here instead; products is the only caller input, and
// it's checked against the two known Pro product IDs.
export async function GET(req: NextRequest) {
  if (!isBillingEnabled()) {
    return NextResponse.json({ error: 'Billing is not enabled on this instance' }, { status: 404 })
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.redirect(`${APP_URL}/login`)
  }

  const products = new URL(req.url).searchParams.getAll('products')
  if (products.length === 0 || !products.every((p) => ALLOWED_PRODUCT_IDS.includes(p))) {
    return NextResponse.json({ error: 'Invalid product' }, { status: 400 })
  }

  try {
    const checkout = await polar.checkouts.create({
      products,
      successUrl: `${APP_URL}/profile?upgraded=1`,
      returnUrl: `${APP_URL}/profile`,
      externalCustomerId: user.id,
      customerEmail: user.email ?? undefined,
    })
    return NextResponse.redirect(checkout.url)
  } catch (error) {
    console.error('Polar checkout creation failed:', error)
    return NextResponse.json({ error: 'Checkout failed' }, { status: 500 })
  }
}
