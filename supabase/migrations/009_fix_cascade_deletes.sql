-- Fix FK constraints that were missing ON DELETE CASCADE,
-- which caused "Database error deleting user" on account deactivation.
--
-- reviews.client_id blocked cascade-deleting clients.
-- case_studies.review_id blocked cascade-deleting reviews.

alter table public.reviews
  drop constraint if exists reviews_client_id_fkey,
  add constraint reviews_client_id_fkey
    foreign key (client_id) references public.clients(id) on delete cascade;

alter table public.case_studies
  drop constraint if exists case_studies_review_id_fkey,
  add constraint case_studies_review_id_fkey
    foreign key (review_id) references public.reviews(id) on delete cascade;
