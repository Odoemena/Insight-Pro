-- InsightPro: run once in the Supabase dashboard → SQL Editor → New query → Run.
-- Safe to run again: it only creates what is missing.

-- Everything the admin manages, as one document (see src/server/store.ts)
create table if not exists public.app_state (
  id integer primary key check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- Nobody can read or change it through Supabase's public API; only the website's server
-- connection (DATABASE_URL) can
alter table public.app_state enable row level security;
revoke all on public.app_state from anon, authenticated;

-- Photos uploaded in the admin. Private: the website serves them at /media/…
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', false, 12582912, array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'])
on conflict (id) do nothing;
