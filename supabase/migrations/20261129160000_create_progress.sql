-- Applied to the Hanlu Supabase project (ChineseApp) on 2026-11-29.
-- One row per learner: their whole Hanlu progress as JSON, as saved on the device.
create table public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  schema_version integer not null default 2,
  updated_at timestamptz not null default now()
);

comment on table public.progress is 'Hanlu learner progress synced from devices. Each user can only read and write their own row.';

alter table public.progress enable row level security;

create policy "Read own progress" on public.progress
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Insert own progress" on public.progress
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Update own progress" on public.progress
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Delete own progress" on public.progress
  for delete to authenticated
  using ((select auth.uid()) = user_id);
