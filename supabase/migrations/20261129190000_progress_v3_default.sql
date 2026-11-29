-- Existing v2 rows remain readable. The client migrates the JSON on the next sync.
alter table public.progress alter column schema_version set default 3;

-- A stale v2 client must not overwrite v3 data after another device syncs it.
create function public.reject_progress_schema_downgrade()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.schema_version < old.schema_version then
    raise exception 'Progress schema version cannot decrease' using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger reject_progress_schema_downgrade
before update on public.progress
for each row execute function public.reject_progress_schema_downgrade();
