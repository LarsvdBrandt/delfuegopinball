-- ---------- Seintje op je telefoon als je moet spelen ----------
create table public.push_subs (
  entry_id uuid not null references public.entries (id) on delete cascade,
  endpoint text not null check (length(endpoint) <= 1000),
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  primary key (entry_id, endpoint)
);
alter table public.push_subs enable row level security;
revoke all on public.push_subs from anon, authenticated;
grant all on public.push_subs to service_role;
