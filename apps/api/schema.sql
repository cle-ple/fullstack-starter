-- Idempotent. No migrations yet: add a migration tool before the first schema change.
create table if not exists notes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null default '',
  created_at timestamptz not null default now()
);
