-- InvoProof Database Schema
-- Run this in the Supabase SQL editor

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- users (mirrors Supabase Auth users, extended with profile fields)
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text,
  username text unique,
  title text,
  bio text,
  plan text not null default 'free' check (plan in ('free', 'pro', 'lifetime')),
  created_at timestamp with time zone default now()
);

-- clients
create table public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade not null,
  name text not null,
  email text not null,
  company text,
  created_at timestamp with time zone default now()
);

-- invoices
-- invoice_token is nullable — generated only when freelancer clicks "Send invoice"
create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade not null,
  client_id uuid references public.clients(id) not null,
  invoice_number text not null,
  subject text,
  invoice_token text unique,
  status text not null default 'draft'
    check (status in ('draft','sent','viewed','under_review','paid','review_requested','review_received')),
  issue_date date not null default current_date,
  due_date date,
  notes text,
  currency text not null default 'USD',
  terms_and_conditions text,
  additional_info text,
  contact_details text,
  total_amount numeric not null default 0,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  sent_at timestamp with time zone,
  viewed_at timestamp with time zone,
  under_review_at timestamp with time zone,
  paid_at timestamp with time zone,
  review_requested_at timestamp with time zone,
  review_received_at timestamp with time zone,
  token_expires_at timestamp with time zone
);

-- invoice_items
create table public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid references public.invoices(id) on delete cascade not null,
  description text not null,
  quantity numeric not null default 1,
  unit_price numeric not null default 0,
  amount numeric not null default 0
);

-- reviews
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid references public.invoices(id) on delete cascade not null,
  client_id uuid references public.clients(id) on delete cascade not null,
  token text unique not null default encode(gen_random_bytes(32), 'hex'),
  token_used boolean not null default false,
  token_expires_at timestamp with time zone not null default (now() + interval '7 days'),
  rating integer check (rating between 1 and 5),
  what_delivered text,
  what_it_was_like text,
  submitted_at timestamp with time zone
);

-- case_studies
create table public.case_studies (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid references public.invoices(id) on delete cascade not null,
  review_id uuid references public.reviews(id) on delete cascade not null,
  user_id uuid references public.users(id) on delete cascade not null,
  project_type text,
  freelancer_description text,
  budget_range text,
  duration text,
  is_visible boolean not null default true,
  created_at timestamp with time zone default now()
);

-- ============================================================
-- Row Level Security
-- ============================================================

alter table public.users enable row level security;
alter table public.clients enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;
alter table public.reviews enable row level security;
alter table public.case_studies enable row level security;

-- users: owner-only read. Public profile pages, the sitemap, and OG images
-- read via supabaseAdmin (service role, bypasses RLS) instead of a public
-- policy, since a row-level "using (true)" policy can't restrict which
-- columns (e.g. email, plan) are exposed — see migration 010.
-- Rows are created only by the handle_new_user() trigger. Users may update
-- only their profile fields — never plan or email (migration 011).
create policy "users_own_read" on public.users for select using (auth.uid() = id);
create policy "users_own_update" on public.users for update using (auth.uid() = id);

-- clients: freelancer owns their clients
create policy "clients_own_all" on public.clients
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- invoices: freelancer can read their own, and edit/delete only drafts.
-- No direct insert: createInvoice inserts via the service role after the
-- free-plan limit and client-ownership checks. Status/token/timestamp
-- columns are written only by server code using the service role
-- (see the column grants below and migration 011).
create policy "invoices_own_read" on public.invoices
  for select using (auth.uid() = user_id);
create policy "invoices_own_update_draft" on public.invoices
  for update
  using (auth.uid() = user_id and status = 'draft')
  with check (
    auth.uid() = user_id
    and status = 'draft'
    and exists (select 1 from public.clients c where c.id = client_id and c.user_id = auth.uid())
  );
create policy "invoices_own_delete_draft" on public.invoices
  for delete using (auth.uid() = user_id and status = 'draft');

-- invoice_items: readable via invoice ownership; writable only while the invoice is a draft
create policy "items_own_read" on public.invoice_items
  for select using (
    exists (select 1 from public.invoices i where i.id = invoice_id and i.user_id = auth.uid())
  );
create policy "items_own_write_draft" on public.invoice_items
  for all
  using (
    exists (
      select 1 from public.invoices i
      where i.id = invoice_id and i.user_id = auth.uid() and i.status = 'draft'
    )
  )
  with check (
    exists (
      select 1 from public.invoices i
      where i.id = invoice_id and i.user_id = auth.uid() and i.status = 'draft'
    )
  );

-- reviews: freelancer can read their own; writes handled by API routes (service role)
create policy "reviews_own_read" on public.reviews
  for select using (
    exists (select 1 from public.invoices i where i.id = invoice_id and i.user_id = auth.uid())
  );

-- case_studies: public read (visible only); owner can read all of theirs,
-- toggle is_visible, and delete. No direct insert: createCaseStudy inserts via
-- the service role after checking the invoice + review belong to the caller.
create policy "case_studies_public_read" on public.case_studies
  for select using (is_visible = true);
create policy "case_studies_own_read" on public.case_studies
  for select using (auth.uid() = user_id);
create policy "case_studies_own_update" on public.case_studies
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "case_studies_own_delete" on public.case_studies
  for delete using (auth.uid() = user_id);

-- ============================================================
-- Column-level grants (migration 011)
-- RLS restricts rows, not columns. These stop a signed-in user from writing
-- server-owned columns (plan, status, tokens, timestamps) with a direct API call.
-- ============================================================

revoke insert, update on public.users from anon, authenticated;
grant update (full_name, username, title, bio) on public.users to authenticated;

revoke insert, update on public.invoices from anon, authenticated;
grant update (
  client_id, invoice_number, subject, issue_date, due_date, notes, currency,
  terms_and_conditions, additional_info, contact_details, total_amount, updated_at
) on public.invoices to authenticated;

revoke insert, update on public.case_studies from anon, authenticated;
grant update (is_visible) on public.case_studies to authenticated;

-- ============================================================
-- Trigger: auto-create user profile row on Supabase Auth signup
-- ============================================================

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.users (id, email, full_name, username)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    nullif(trim(new.raw_user_meta_data->>'username'), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
