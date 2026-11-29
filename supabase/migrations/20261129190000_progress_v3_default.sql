-- The JSON payload is migrated by clients. Existing v2 rows remain readable.
alter table public.progress alter column schema_version set default 3;
