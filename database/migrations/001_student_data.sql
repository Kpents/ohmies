-- Run once in the selected Supabase project. No user data is seeded.
create table if not exists public.student_snapshots (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint payload_size check (octet_length(payload::text) < 1000000)
);
alter table public.student_snapshots enable row level security;
revoke all on public.student_snapshots from anon;
grant select, insert, update, delete on public.student_snapshots to authenticated;
create policy "Students read their own snapshot" on public.student_snapshots for select to authenticated using ((select auth.uid()) = user_id);
create policy "Students insert their own snapshot" on public.student_snapshots for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Students update their own snapshot" on public.student_snapshots for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Students delete their own snapshot" on public.student_snapshots for delete to authenticated using ((select auth.uid()) = user_id);
create index if not exists student_snapshots_updated_at on public.student_snapshots(updated_at);
-- Documents and conversations stay device-local in this release. This snapshot
-- schema supports explicit guest-to-account backup and restore, protected by RLS.
