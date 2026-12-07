import { Webhooks } from '@polar-sh/nextjs'
import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { sendPlanUpgradeEmail } from '@/lib/email'
import { APP_URL } from '@/lib/app-url'
import { isBillingEnabled } from '@/lib/billing'

const PRO_MONTHLY_PRODUCT_ID = process.env.POLAR_PRODUCT_ID_PRO_MONTHLY
const PRO_LIFETIME_PRODUCT_ID = process.env.POLAR_PRODUCT_ID_PRO_LIFETIME

interface PolarCustomerRef {
  externalId?: string | null
  email?: string | null
}

/** Resolves a Polar customer back to an InvoProof user by externalId (set at
 * checkout time), falling back to email match if externalId is missing. */
async function findUserId(customer: PolarCustomerRef): Promise<string | null> {
  if (customer.externalId) return customer.externalId

  if (customer.email) {
    const { data } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('email', customer.email)
      .maybeSingle()
    if (data) return data.id
  }

  return null
}

/** Atomically sets plan only if it differs from the current value. Returns
 * true if the plan actually changed — i.e. a genuine upgrade, not a webhook
 * retry or a recovered-payment re-activation of an already-Pro user.
 * Never downgrades an existing 'lifetime' plan to 'pro' — lifetime is the
 * higher tier, so a stray monthly-subscription event can't clobber it. */
async function upgradePlanIfChanged(userId: string, plan: 'pro' | 'lifetime'): Promise<boolean> {
  let query = supabaseAdmin.from('users').update({ plan }).eq('id', userId).neq('plan', plan)
  if (plan === 'pro') query = query.neq('plan', 'lifetime')
  const { data, error } = await query.select('id')
  if (error) {
    console.error(`Failed to update plan to '${plan}' for user ${userId}:`, error)
    return false
  }
  return (data?.length ?? 0) > 0
}

async function notifyUpgrade(userId: string, plan: 'pro' | 'lifetime') {
  const { data: user } = await supabaseAdmin
    .from('users')
    .select('full_name, email')
    .eq('id', userId)
    .single()
  if (!user) return

  try {
    await sendPlanUpgradeEmail({
      to: user.email,
      freelancerName: user.full_name ?? 'there',
      plan,
      dashboardUrl: `${APP_URL}/dashboard`,
    })
  } catch (err) {
    console.error('Failed to send plan upgrade email:', err)
  }
}

const handleWebhook = Webhooks({
  webhookSecret: process.env.POLAR_WEBHOOK_SECRET ?? '',

  // One-time purchases (Pro Lifetime). Subscription billing also emits
  // order.paid for each renewal, so only act when there's no subscriptionId.
  onOrderPaid: async (payload) => {
    const order = payload.data
    if (order.subscriptionId) return
    if (order.productId !== PRO_LIFETIME_PRODUCT_ID) return

    const userId = await findUserId(order.customer)
    if (!userId) {
      console.error('Polar order.paid: no matching InvoProof user for customer', order.customer)
      return
    }
    const changed = await upgradePlanIfChanged(userId, 'lifetime')
    if (changed) await notifyUpgrade(userId, 'lifetime')
  },

  // Pro Monthly becomes active (new subscription or payment recovered).
  onSubscriptionActive: async (payload) => {
    const subscription = payload.data
    if (subscription.productId !== PRO_MONTHLY_PRODUCT_ID) return

    const userId = await findUserId(subscription.customer)
    if (!userId) {
      console.error('Polar subscription.active: no matching InvoProof user for customer', subscription.customer)
      return
    }
    const changed = await upgradePlanIfChanged(userId, 'pro')
    if (changed) await notifyUpgrade(userId, 'pro')
  },

  // Access actually ends (final cancellation or unrecoverable payment failure).
  // subscription.canceled is NOT handled here — the customer keeps access
  // until the current period ends, at which point Polar sends this event.
  onSubscriptionRevoked: async (payload) => {
    const subscription = payload.data
    if (subscription.productId !== PRO_MONTHLY_PRODUCT_ID) return

    const userId = await findUserId(subscription.customer)
    if (!userId) {
      console.error('Polar subscription.revoked: no matching InvoProof user for customer', subscription.customer)
      return
    }

    // Atomic conditional update — avoids a race where a concurrent lifetime
    // purchase lands between a read-then-write check and gets clobbered back to 'free'.
    await supabaseAdmin.from('users').update({ plan: 'free' }).eq('id', userId).neq('plan', 'lifetime')
  },
})

// Self-hosted instances without Polar configured don't expose a webhook at all.
export async function POST(req: NextRequest) {
  if (!isBillingEnabled()) {
    return NextResponse.json({ error: 'Billing is not enabled on this instance' }, { status: 404 })
  }
  return handleWebhook(req)
}
