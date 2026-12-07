-- Allow null username for Google OAuth users (set during onboarding)
alter table public.users alter column username drop not null;

-- Update trigger: handle Google OAuth where name is in 'name' not 'full_name'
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
