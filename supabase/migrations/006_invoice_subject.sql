-- Add subject field to invoices (what the invoice is for)
alter table public.invoices add column if not exists subject text;
