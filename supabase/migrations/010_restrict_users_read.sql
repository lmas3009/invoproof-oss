-- Fix: "users_public_read" (`using (true)`) exposed every column of public.users —
-- including email and plan — to any request, not just the full_name/title/bio
-- shown on public profile pages. RLS restricts rows, not columns, so there was
-- no way to keep it "public but only the safe fields" without a dedicated view.
--
-- Public profile pages, the sitemap, and OG images already read via
-- supabaseAdmin (service role, bypasses RLS), so they're unaffected. The only
-- session-client cross-row read was the username-availability check in
-- src/app/actions/auth.ts, which now uses supabaseAdmin for that lookup.

drop policy if exists "users_public_read" on public.users;

create policy "users_own_read" on public.users
  for select using (auth.uid() = id);
