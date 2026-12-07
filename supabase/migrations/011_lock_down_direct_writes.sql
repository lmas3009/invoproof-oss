-- Lock down what a signed-in user can write directly through the Supabase API.
--
-- The anon key and the user's own JWT are both available in the browser, so
-- anything RLS + table grants allow, a user can do with a hand-written REST
-- call — the server actions' checks don't apply. Before this migration:
--
--   * users_own_update let a user set their own `plan` (free Pro/Lifetime,
--     bypassing Polar) or `email` (which the Polar webhook falls back to for
--     matching purchases).
--   * invoices_own_all let a user insert past the free-plan limit, and set
--     any `status` directly — e.g. mark invoices `review_received`, which
--     inflates "projects completed" on their public profile without any
--     client ever confirming anything.
--   * case_studies_own_write let a user insert case studies past the
--     free-plan limit, and with an arbitrary review_id/invoice_id.
--
-- After this migration:
--   * users: only full_name, username, title, bio are user-updatable. Rows
--     are created by the handle_new_user() trigger (security definer).
--   * invoices: no direct INSERT (createInvoice inserts via the service role
--     after the limit + client-ownership checks). UPDATE only on content
--     columns, and only while the invoice is a draft. Status/token/timestamp
--     columns are written only by server code using the service role.
--   * invoice_items: writable only while the parent invoice is a draft.
--   * case_studies: no direct INSERT (createCaseStudy inserts via the service
--     role after checking the invoice + review belong to the caller). UPDATE
--     only on is_visible.
--
-- The service role (supabaseAdmin) is unaffected by grants and RLS.

-- ------------------------------------------------------------
-- users
-- ------------------------------------------------------------
revoke insert, update on public.users from anon, authenticated;
grant update (full_name, username, title, bio) on public.users to authenticated;

drop policy if exists "users_own_insert" on public.users;

-- ------------------------------------------------------------
-- invoices
-- ------------------------------------------------------------
revoke insert, update on public.invoices from anon, authenticated;
grant update (
  client_id, invoice_number, subject, issue_date, due_date, notes, currency,
  terms_and_conditions, additional_info, contact_details, total_amount, updated_at
) on public.invoices to authenticated;

drop policy if exists "invoices_own_all" on public.invoices;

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

-- ------------------------------------------------------------
-- invoice_items
-- ------------------------------------------------------------
drop policy if exists "items_own_all" on public.invoice_items;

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

-- ------------------------------------------------------------
-- case_studies
-- ------------------------------------------------------------
revoke insert, update on public.case_studies from anon, authenticated;
grant update (is_visible) on public.case_studies to authenticated;

drop policy if exists "case_studies_own_write" on public.case_studies;

create policy "case_studies_own_read" on public.case_studies
  for select using (auth.uid() = user_id);

create policy "case_studies_own_update" on public.case_studies
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "case_studies_own_delete" on public.case_studies
  for delete using (auth.uid() = user_id);
