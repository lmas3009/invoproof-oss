-- Add plan column to users
alter table public.users
  add column if not exists plan text not null default 'free'
  check (plan in ('free', 'pro', 'lifetime'));
