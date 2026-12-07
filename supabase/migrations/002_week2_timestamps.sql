-- Week 2 migration: nullable invoice_token + per-status timestamps
-- Run this in the Supabase SQL editor if you already ran the Week 1 schema.

-- Make invoice_token nullable (token is generated only when freelancer clicks "Send")
alter table public.invoices
  alter column invoice_token drop not null,
  alter column invoice_token drop default;

-- Add per-status timestamp columns for the status tracker UI
alter table public.invoices
  add column if not exists sent_at timestamp with time zone,
  add column if not exists viewed_at timestamp with time zone,
  add column if not exists paid_at timestamp with time zone,
  add column if not exists review_requested_at timestamp with time zone,
  add column if not exists review_received_at timestamp with time zone;
