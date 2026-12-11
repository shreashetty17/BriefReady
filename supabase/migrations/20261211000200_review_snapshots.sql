create table public.review_snapshots (
  id uuid not null,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object' and octet_length(snapshot::text) <= 262144),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.review_snapshots enable row level security;
revoke all on public.review_snapshots from anon, authenticated;
grant select, insert, update, delete on public.review_snapshots to authenticated;

create policy review_snapshots_owner on public.review_snapshots
  for all to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
