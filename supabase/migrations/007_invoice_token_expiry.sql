-- Add token_expires_at to invoices so invoice links expire after 90 days from sending.
-- Existing sent invoices get a 90-day window from now.
ALTER TABLE public.invoices
  ADD COLUMN IF NOT EXISTS token_expires_at timestamptz;

-- Backfill: give already-sent invoices 90 days from now
UPDATE public.invoices
  SET token_expires_at = now() + interval '90 days'
  WHERE token_expires_at IS NULL
    AND status != 'draft';
