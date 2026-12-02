-- Durable runtime state for free hosts. No private service key is required.
create schema if not exists ohmies_private;
revoke all on schema ohmies_private from public, anon;
grant usage on schema ohmies_private to authenticated;

create table ohmies_private.usage_windows (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('chat','feedback')),
  usage_day date not null,
  hits integer not null check (hits > 0),
  minute_id bigint not null,
  minute_hits integer not null check (minute_hits > 0),
  primary key(user_id,kind,usage_day)
);
alter table ohmies_private.usage_windows enable row level security;
revoke all on ohmies_private.usage_windows from public, anon, authenticated;

-- This private helper owns only a fixed, caller-scoped counter operation.
-- Clients cannot supply a user ID, count, clock or limit.
create function ohmies_private.consume_usage(p_kind text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  day_utc date := (now() at time zone 'UTC')::date;
  minute_now bigint := floor(extract(epoch from now())/60)::bigint;
  minute_limit integer;
  accepted integer;
begin
  if actor is null or p_kind is null or p_kind not in ('chat','feedback') then
    return false;
  end if;
  minute_limit := case when p_kind='chat' then 6 else 3 end;
  delete from ohmies_private.usage_windows
    where user_id=actor and usage_day < day_utc-7;
  insert into ohmies_private.usage_windows as w
    (user_id,kind,usage_day,hits,minute_id,minute_hits)
    values(actor,p_kind,day_utc,1,minute_now,1)
    on conflict(user_id,kind,usage_day) do update
      set hits=w.hits+1, minute_id=minute_now,
          minute_hits=case when w.minute_id=minute_now then w.minute_hits+1 else 1 end
      where w.hits<10 and (w.minute_id<>minute_now or w.minute_hits<minute_limit)
    returning hits into accepted;
  return accepted is not null;
end;
$$;
revoke all on function ohmies_private.consume_usage(text) from public, anon;
grant execute on function ohmies_private.consume_usage(text) to authenticated;

-- Exposed wrapper stays SECURITY INVOKER; the privileged helper is private.
create function public.consume_ohmies_usage(p_kind text)
returns boolean language sql security invoker set search_path = '' as $$
  select ohmies_private.consume_usage(p_kind);
$$;
revoke all on function public.consume_ohmies_usage(text) from public, anon;
grant execute on function public.consume_ohmies_usage(text) to authenticated;

create table public.student_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('bug','accuracy','experience')),
  text text not null check (length(text) between 5 and 4000),
  course text not null default '' check (length(course)<=150),
  created_at timestamptz not null default now()
);
alter table public.student_feedback enable row level security;
revoke all on public.student_feedback from public, anon, authenticated;
grant select, insert, delete on public.student_feedback to authenticated;
create index student_feedback_user on public.student_feedback(user_id);
create policy "Students read their own feedback" on public.student_feedback
  for select to authenticated using ((select auth.uid())=user_id);
create policy "Students submit their own feedback" on public.student_feedback
  for insert to authenticated with check ((select auth.uid())=user_id);
create policy "Students delete their own feedback" on public.student_feedback
  for delete to authenticated using ((select auth.uid())=user_id);
