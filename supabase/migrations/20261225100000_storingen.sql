-- ---------- Storing melden op een echte kast ----------
create table public.faults (
  id uuid primary key default gen_random_uuid(),
  machine_id uuid not null references public.machines (id) on delete cascade,
  kind text not null check (kind in ('bal', 'flipper', 'telt', 'aan', 'anders')),
  note text not null default '' check (length(note) <= 200),
  created_at timestamptz not null default now(),
  solved_at timestamptz
);
create index faults_open_idx on public.faults (machine_id) where solved_at is null;
alter table public.faults enable row level security;
revoke all on public.faults from anon, authenticated;
grant all on public.faults to service_role;
