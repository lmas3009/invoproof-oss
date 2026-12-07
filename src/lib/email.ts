import { Resend } from 'resend'

const FROM = process.env.RESEND_FROM_EMAIL ?? 'onboarding@resend.dev'

function escHtml(s: string | null | undefined): string {
  if (!s) return ''
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

interface InvoiceItem {
  description: string
  quantity: number
  unit_price: number
  amount: number
}

interface SendInvoiceEmailParams {
  to: string
  clientName: string
  freelancerName: string
  invoiceNumber: string
  subject: string | null
  totalAmount: string
  dueDate: string | null
  invoiceUrl: string
  items: InvoiceItem[]
  currencySymbol: string
}

export async function sendInvoiceEmail({
  to,
  clientName,
  freelancerName,
  invoiceNumber,
  subject,
  totalAmount,
  dueDate,
  invoiceUrl,
  items,
  currencySymbol,
}: SendInvoiceEmailParams) {
  const resend = new Resend(process.env.RESEND_API_KEY)

  const safeClientName = escHtml(clientName)
  const safeFreelancerName = escHtml(freelancerName)
  const safeInvoiceNumber = escHtml(invoiceNumber)
  const safeSubject = escHtml(subject)
  const safeTotalAmount = escHtml(totalAmount)
  const safeDueDate = escHtml(dueDate)

  const itemRows = items
    .map(
      (item) => `
      <tr>
        <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; font-size: 14px; color: #1e293b;">
          ${escHtml(item.description)}
        </td>
        <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; font-size: 14px;
                   color: #64748b; text-align: right; white-space: nowrap;">
          ${item.quantity} × ${escHtml(currencySymbol)}${Number(item.unit_price).toFixed(2)}
        </td>
        <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; font-size: 14px;
                   font-weight: 600; color: #0f172a; text-align: right; white-space: nowrap;">
          ${escHtml(currencySymbol)}${Number(item.amount).toFixed(2)}
        </td>
      </tr>`
    )
    .join('')

  const { error } = await resend.emails.send({
    from: FROM,
    to,
    subject: `Invoice ${invoiceNumber} from ${freelancerName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 580px; margin: 0 auto; color: #1e293b;">

        <div style="border-bottom: 2px solid #0F6E56; padding-bottom: 16px; margin-bottom: 24px; display: flex; align-items: center; gap: 8px;">
          <svg width="26" height="26" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" style="display:inline-block;vertical-align:middle;">
            <rect x="2" y="1" width="20" height="27" rx="3" fill="#0F6E56"/>
            <rect x="6" y="8" width="12" height="1.5" rx="0.75" fill="white" fill-opacity="0.65"/>
            <rect x="6" y="12" width="9" height="1.5" rx="0.75" fill="white" fill-opacity="0.65"/>
            <rect x="6" y="16" width="11" height="1.5" rx="0.75" fill="white" fill-opacity="0.65"/>
            <rect x="6" y="20" width="7" height="1.5" rx="0.75" fill="white" fill-opacity="0.65"/>
            <circle cx="23" cy="25" r="7.5" fill="white"/>
            <circle cx="23" cy="25" r="6.5" fill="#1D9E75"/>
            <path d="M19.5 25L22 27.5L27 22" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span style="font-size: 17px; font-weight: 700; letter-spacing: -0.3px; vertical-align: middle;"><span style="color: #0f172a;">Invo</span><span style="color: #0F6E56;">Proof</span></span>
        </div>

        <h2 style="font-size: 20px; margin: 0 0 8px 0;">Hi ${safeClientName},</h2>
        <p style="font-size: 15px; line-height: 1.6; color: #475569; margin: 0 0 4px 0;">
          <strong style="color: #0f172a;">${safeFreelancerName}</strong> has sent you an invoice for review and payment.
        </p>
        ${safeSubject ? `<p style="font-size: 15px; color: #0f172a; font-weight: 600; margin: 0 0 24px 0;">For: ${safeSubject}</p>` : '<div style="margin-bottom: 24px;"></div>'}

        <!-- Summary card -->
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px;
                    padding: 20px 24px; margin-bottom: 24px;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="font-size: 13px; color: #64748b; padding-bottom: 4px;">From</td>
              <td style="font-size: 13px; color: #64748b; padding-bottom: 4px; text-align: right;">Invoice #</td>
            </tr>
            <tr>
              <td style="font-size: 16px; font-weight: 600; color: #0f172a; padding-bottom: 16px;">
                ${safeFreelancerName}
              </td>
              <td style="font-size: 16px; font-weight: 600; color: #0f172a; padding-bottom: 16px; text-align: right;">
                ${safeInvoiceNumber}
              </td>
            </tr>
            <tr>
              <td colspan="2" style="border-top: 1px solid #e2e8f0; padding-top: 16px;">
                <p style="margin: 0 0 4px 0; font-size: 13px; color: #64748b;">Amount due</p>
                <p style="margin: 0; font-size: 26px; font-weight: 700; color: #0F6E56;">${safeTotalAmount}</p>
              </td>
            </tr>
            ${safeDueDate ? `
            <tr>
              <td colspan="2" style="padding-top: 12px;">
                <p style="margin: 0 0 4px 0; font-size: 13px; color: #64748b;">Due date</p>
                <p style="margin: 0; font-size: 15px; color: #0f172a; font-weight: 500;">${safeDueDate}</p>
              </td>
            </tr>` : ''}
          </table>
        </div>

        <!-- Line items -->
        ${items.length > 0 ? `
        <div style="margin-bottom: 24px;">
          <p style="font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase;
                    letter-spacing: 0.05em; margin: 0 0 8px 0;">Work summary</p>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr>
                <th style="text-align: left; font-size: 12px; color: #94a3b8; font-weight: 500;
                           padding-bottom: 8px; border-bottom: 1px solid #e2e8f0;">Description</th>
                <th style="text-align: right; font-size: 12px; color: #94a3b8; font-weight: 500;
                           padding-bottom: 8px; border-bottom: 1px solid #e2e8f0;">Qty × Price</th>
                <th style="text-align: right; font-size: 12px; color: #94a3b8; font-weight: 500;
                           padding-bottom: 8px; border-bottom: 1px solid #e2e8f0;">Amount</th>
              </tr>
            </thead>
            <tbody>${itemRows}</tbody>
            <tfoot>
              <tr>
                <td colspan="2" style="padding-top: 12px; font-size: 14px; font-weight: 600;
                                       color: #475569; text-align: right;">Total</td>
                <td style="padding-top: 12px; font-size: 16px; font-weight: 700;
                           color: #0F6E56; text-align: right;">${safeTotalAmount}</td>
              </tr>
            </tfoot>
          </table>
        </div>` : ''}

        <p style="margin: 32px 0 8px 0;">
          <a href="${invoiceUrl}"
             style="background: #0F6E56; color: white; padding: 13px 32px; border-radius: 8px;
                    text-decoration: none; font-weight: 600; font-size: 15px; display: inline-block;">
            View &amp; confirm invoice
          </a>
        </p>
        <p style="color: #94a3b8; font-size: 13px; margin-top: 16px;">
          You can confirm payment directly from the invoice page once you&apos;re ready.
        </p>
      </div>
    `,
  })
  if (error) throw new Error(error.message)
}

interface ReviewRequestEmailParams {
  to: string
  clientName: string
  freelancerName: string
  reviewToken: string
  appUrl: string
  invoiceSubject?: string | null
}

export async function sendReviewRequestEmail({
  to,
  clientName,
  freelancerName,
  reviewToken,
  appUrl,
  invoiceSubject,
}: ReviewRequestEmailParams) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  const reviewUrl = `${appUrl}/review/${reviewToken}`

  const { error } = await resend.emails.send({
    from: FROM,
    to,
    subject: `How did your project with ${freelancerName} go?`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #1e293b;">
        <h2 style="font-size: 20px; margin-bottom: 16px;">Hi ${escHtml(clientName)},</h2>
        <p style="font-size: 15px; line-height: 1.6; color: #475569; margin: 0 0 4px 0;">
          It would mean a lot to <strong style="color: #0f172a;">${escHtml(freelancerName)}</strong> if you'd share a quick review
          of your project together. It takes under 2 minutes.
        </p>
        ${invoiceSubject ? `<p style="font-size: 14px; color: #64748b; margin: 0 0 28px 0;">Project: <strong style="color: #0f172a;">${escHtml(invoiceSubject)}</strong></p>` : '<div style="margin-bottom: 28px;"></div>'}
        <p style="margin: 0 0 24px 0;">
          <a href="${reviewUrl}"
             style="background: #0F6E56; color: white; padding: 12px 28px; border-radius: 8px;
                    text-decoration: none; font-weight: 600; font-size: 15px; display: inline-block;">
            Leave a review
          </a>
        </p>
        <p style="color: #94a3b8; font-size: 13px;">
          This link expires in 7 days and can only be used once.
        </p>
      </div>
    `,
  })
  if (error) throw new Error(error.message)
}

interface ReviewReceivedEmailParams {
  to: string
  freelancerName: string
  clientName: string
  dashboardUrl: string
  rating: number
  reviewPreview: string
  invoiceSubject?: string | null
}

export async function sendReviewReceivedEmail({
  to,
  freelancerName,
  clientName,
  dashboardUrl,
  rating,
  reviewPreview,
  invoiceSubject,
}: ReviewReceivedEmailParams) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating)
  const rawPreview =
    reviewPreview.length > 160 ? reviewPreview.slice(0, 160).trimEnd() + '…' : reviewPreview
  const preview = escHtml(rawPreview)

  const { error } = await resend.emails.send({
    from: FROM,
    to,
    subject: `${clientName} left you a review ⭐`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #1e293b;">
        <h2 style="font-size: 20px; margin-bottom: 16px;">Hi ${escHtml(freelancerName)},</h2>
        <p style="font-size: 15px; line-height: 1.6; color: #475569; margin: 0 0 4px 0;">
          <strong style="color: #0f172a;">${escHtml(clientName)}</strong> just left you a verified review on InvoProof.
        </p>
        ${invoiceSubject ? `<p style="font-size: 14px; color: #64748b; margin: 0 0 20px 0;">Project: <strong style="color: #0f172a;">${escHtml(invoiceSubject)}</strong></p>` : '<div style="margin-bottom: 20px;"></div>'}
        <div style="background: #f8fafc; border-left: 3px solid #0F6E56; padding: 16px 20px;
                    border-radius: 4px; margin-bottom: 24px;">
          <p style="font-size: 22px; color: #f59e0b; margin: 0 0 8px 0; letter-spacing: 2px;">
            ${stars}
          </p>
          <p style="font-size: 14px; color: #475569; font-style: italic; margin: 0;">
            &ldquo;${preview}&rdquo;
          </p>
        </div>
        <p style="font-size: 15px; line-height: 1.6; color: #475569;">
          You can now publish this project as a case study on your public portfolio.
        </p>
        <p style="margin: 32px 0;">
          <a href="${dashboardUrl}"
             style="background: #0F6E56; color: white; padding: 12px 28px; border-radius: 8px;
                    text-decoration: none; font-weight: 600; font-size: 15px; display: inline-block;">
            View in dashboard
          </a>
        </p>
      </div>
    `,
  })
  if (error) throw new Error(error.message)
}

interface PlanUpgradeEmailParams {
  to: string
  freelancerName: string
  plan: 'pro' | 'lifetime'
  dashboardUrl: string
}

const PLAN_COPY = {
  pro: {
    subject: 'Welcome to InvoProof Pro 🎉',
    heading: "You're on InvoProof Pro",
    billingLine: "You'll be billed $9/mo — manage or cancel anytime from the receipt email Polar sent you.",
  },
  lifetime: {
    subject: 'Welcome to InvoProof Pro Lifetime 🎉',
    heading: "You're on InvoProof Pro Lifetime",
    billingLine: 'This was a one-time payment — you now have Pro access forever, no further charges.',
  },
} as const

export async function sendPlanUpgradeEmail({
  to,
  freelancerName,
  plan,
  dashboardUrl,
}: PlanUpgradeEmailParams) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  const copy = PLAN_COPY[plan]

  const { error } = await resend.emails.send({
    from: FROM,
    to,
    subject: copy.subject,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #1e293b;">
        <h2 style="font-size: 20px; margin-bottom: 16px;">Hi ${escHtml(freelancerName)},</h2>
        <p style="font-size: 15px; line-height: 1.6; color: #475569; margin: 0 0 4px 0;">
          Payment received — <strong style="color: #0f172a;">${escHtml(copy.heading)}</strong>.
        </p>
        <p style="font-size: 14px; color: #64748b; margin: 0 0 24px 0;">
          ${escHtml(copy.billingLine)}
        </p>
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px;
                    padding: 20px 24px; margin-bottom: 24px;">
          <p style="font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase;
                    letter-spacing: 0.05em; margin: 0 0 12px 0;">Now unlocked</p>
          <ul style="margin: 0; padding: 0; list-style: none;">
            ${['Unlimited invoices', 'Unlimited case studies', 'Invoice-verified reviews', 'Full status tracker']
              .map(
                (item) => `
              <li style="font-size: 14px; color: #1e293b; padding: 4px 0;">
                <span style="color: #0F6E56; font-weight: 700;">✓</span> ${escHtml(item)}
              </li>`
              )
              .join('')}
          </ul>
        </div>
        <p style="margin: 32px 0 0 0;">
          <a href="${dashboardUrl}"
             style="background: #0F6E56; color: white; padding: 13px 32px; border-radius: 8px;
                    text-decoration: none; font-weight: 600; font-size: 15px; display: inline-block;">
            Go to dashboard
          </a>
        </p>
      </div>
    `,
  })
  if (error) throw new Error(error.message)
}

interface PaymentConfirmedEmailParams {
  to: string
  freelancerName: string
  clientName: string
  invoiceNumber: string
  invoiceSubject?: string | null
}

export async function sendPaymentConfirmedEmail({
  to,
  freelancerName,
  clientName,
  invoiceNumber,
  invoiceSubject,
}: PaymentConfirmedEmailParams) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  const { error } = await resend.emails.send({
    from: FROM,
    to,
    subject: `Payment confirmed by ${clientName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #1e293b;">
        <h2 style="font-size: 20px; margin-bottom: 16px;">Hi ${escHtml(freelancerName)},</h2>
        <p style="font-size: 15px; line-height: 1.6; color: #475569; margin: 0 0 4px 0;">
          <strong style="color: #0f172a;">${escHtml(clientName)}</strong> confirmed payment for invoice
          <strong style="color: #0f172a;">${escHtml(invoiceNumber)}</strong>.
        </p>
        ${invoiceSubject ? `<p style="font-size: 14px; color: #64748b; margin: 0 0 16px 0;">For: <strong style="color: #0f172a;">${escHtml(invoiceSubject)}</strong></p>` : '<div style="margin-bottom: 16px;"></div>'}
        <p style="font-size: 15px; line-height: 1.6; color: #475569;">
          A review request has been automatically sent to them — you&apos;ll be notified when they respond.
        </p>
      </div>
    `,
  })
  if (error) throw new Error(error.message)
}
