-- Applied to the Hanlu Supabase project (ChineseApp) on 2026-11-29.
-- Self-service account deletion (right to erasure). Deletes only the caller's own user;
-- their progress row goes with it through ON DELETE CASCADE.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

comment on function public.delete_my_account() is 'Hanlu: a signed-in user deletes their own account and synced progress.';
