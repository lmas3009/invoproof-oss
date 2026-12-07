import { supabaseAdmin } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

export async function GET() {
  const { data: reviews } = await supabaseAdmin
    .from('reviews')
    .select('rating, invoices(user_id)')
    .not('submitted_at', 'is', null)

  const rows = reviews ?? []
  const reviewsCollected = rows.length
  const avgRating =
    reviewsCollected > 0
      ? rows.reduce((sum, r) => sum + (r.rating ?? 0), 0) / reviewsCollected
      : 0

  const professionalIds = new Set(
    rows
      .map((r) => {
        const invoice = Array.isArray(r.invoices) ? r.invoices[0] : r.invoices
        return invoice?.user_id
      })
      .filter(Boolean)
  )

  return Response.json({
    reviewsCollected,
    avgRating: Math.round(avgRating * 10) / 10,
    professionalsCount: professionalIds.size,
  })
}
