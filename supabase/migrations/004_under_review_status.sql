-- Add under_review to invoice status flow
ALTER TABLE public.invoices DROP CONSTRAINT IF EXISTS invoices_status_check;
ALTER TABLE public.invoices ADD CONSTRAINT invoices_status_check
  CHECK (status IN ('draft','sent','viewed','under_review','paid','review_requested','review_received'));

ALTER TABLE public.invoices
  ADD COLUMN IF NOT EXISTS under_review_at timestamp with time zone;
