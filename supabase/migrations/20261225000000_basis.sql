-- Del Fuego Pinball: basisschema.
-- Alle toegang loopt via de server (secret key). RLS staat aan zonder policies,
-- dus met de publieke sleutel kan niemand iets lezen of schrijven.

create table public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9._-]{3,24}$'),
  display_name text not null check (length(display_name) between 1 and 40),
  role text not null default 'host' check (role in ('eigenaar', 'host')),
  created_at timestamptz not null default now()
);

create table public.settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- API-sleutels, versleuteld door de server (AES-256-GCM).
create table public.secrets (
  key text primary key,
  value text not null,
  hint text not null,
  updated_at timestamptz not null default now()
);

create table public.players (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 2 and 40),
  ifpa_id integer unique,
  ifpa_rank integer,
  ifpa_points numeric,
  ifpa_synced_at timestamptz,
  created_at timestamptz not null default now()
);
create index players_name_idx on public.players (lower(name));

create table public.machines (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 80),
  manufacturer text,
  year integer check (year between 1930 and 2100),
  opdb_id text,
  note text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.photos (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,
  alt text not null default '',
  width integer not null,
  height integer not null,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.tournaments (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null check (length(name) between 3 and 80),
  description text not null default '',
  starts_at timestamptz not null,
  format text not null check (format in ('matchplay', 'strikes', 'highscore')),
  group_size integer not null default 4 check (group_size in (2, 4)),
  rounds_planned integer not null default 5 check (rounds_planned between 1 and 30),
  strikes integer not null default 3 check (strikes between 1 and 12),
  max_players integer check (max_players between 2 and 200),
  machine_ids uuid[] not null default '{}',
  status text not null default 'gepland' check (status in ('gepland', 'bezig', 'afgelopen')),
  signup_open boolean not null default true,
  visible boolean not null default true,
  score_key text not null unique,
  matchplay_id integer,
  matchplay_snapshot jsonb,
  matchplay_synced_at timestamptz,
  ifpa_tournament_id integer,
  ifpa_submitted boolean not null default false,
  created_by uuid references public.staff (user_id) on delete set null,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);
create index tournaments_starts_idx on public.tournaments (starts_at desc);

create table public.entries (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  player_id uuid not null references public.players (id),
  name text not null,
  status text not null default 'aangemeld' check (status in ('aangemeld', 'wachtlijst', 'gestopt')),
  dropped_round integer,
  final_position integer,
  club_points integer,
  created_at timestamptz not null default now(),
  unique (tournament_id, player_id)
);
create index entries_player_idx on public.entries (player_id);

create table public.matches (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  round integer not null check (round > 0),
  position integer not null check (position > 0),
  machine_id uuid references public.machines (id) on delete set null,
  done boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (tournament_id, round, position)
);

create table public.match_players (
  match_id uuid not null references public.matches (id) on delete cascade,
  entry_id uuid not null references public.entries (id) on delete cascade,
  seat integer not null,
  place integer check (place between 1 and 4),
  primary key (match_id, entry_id)
);
create index match_players_entry_idx on public.match_players (entry_id);

create table public.scores (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  entry_id uuid not null references public.entries (id) on delete cascade,
  machine_id uuid not null references public.machines (id) on delete cascade,
  score bigint not null check (score > 0),
  created_at timestamptz not null default now()
);
create index scores_tournament_idx on public.scores (tournament_id);

-- Online flipperkast
create table public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  started_at timestamptz not null default now(),
  used_at timestamptz
);

create table public.game_scores (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique references public.game_sessions (id) on delete cascade,
  name text not null check (length(name) between 2 and 14),
  score bigint not null check (score > 0),
  created_at timestamptz not null default now()
);
create index game_scores_score_idx on public.game_scores (score desc);

create table public.rate_hits (
  key text not null,
  at timestamptz not null default now()
);
create index rate_hits_idx on public.rate_hits (key, at);

-- Telt een poging; geeft false als de limiet bereikt is.
create function public.hit(p_key text, p_max integer, p_seconds integer)
returns boolean language plpgsql set search_path = '' as $$
declare n integer;
begin
  perform pg_advisory_xact_lock(hashtext(p_key));
  delete from public.rate_hits where at < now() - interval '1 day';
  select count(*) into n from public.rate_hits
    where key = p_key and at > now() - make_interval(secs => p_seconds);
  if n >= p_max then return false; end if;
  insert into public.rate_hits (key) values (p_key);
  return true;
end $$;

-- Meldt iemand aan. Vergrendelt het toernooi zodat het maximum altijd klopt.
create function public.signup(p_tournament uuid, p_name text, p_ifpa integer, p_by_staff boolean)
returns table (entry_id uuid, entry_status text, already boolean) language plpgsql set search_path = '' as $$
declare t public.tournaments; v_player uuid; v_entry public.entries; v_count integer; v_status text;
begin
  select * into t from public.tournaments where id = p_tournament for update;
  if not found then raise exception 'TOERNOOI_ONBEKEND'; end if;
  if t.status = 'afgelopen' then raise exception 'AFGELOPEN'; end if;
  if not p_by_staff and (t.status <> 'gepland' or not t.signup_open or not t.visible) then
    raise exception 'INSCHRIJVING_DICHT';
  end if;

  if p_ifpa is not null then
    select id into v_player from public.players where ifpa_id = p_ifpa;
  end if;
  if v_player is null then
    select id into v_player from public.players
      where lower(name) = lower(p_name) and (p_ifpa is null or ifpa_id is null)
      order by created_at limit 1;
    if v_player is not null and p_ifpa is not null then
      update public.players set ifpa_id = p_ifpa where id = v_player;
    end if;
  end if;
  if v_player is null then
    insert into public.players (name, ifpa_id) values (p_name, p_ifpa) returning id into v_player;
  end if;

  select * into v_entry from public.entries e where e.tournament_id = p_tournament and e.player_id = v_player;
  if found then
    return query select v_entry.id, v_entry.status, true;
    return;
  end if;

  select count(*) into v_count from public.entries e
    where e.tournament_id = p_tournament and e.status = 'aangemeld';
  v_status := case when t.max_players is not null and v_count >= t.max_players then 'wachtlijst' else 'aangemeld' end;
  insert into public.entries (tournament_id, player_id, name, status)
    values (p_tournament, v_player, p_name, v_status) returning * into v_entry;
  return query select v_entry.id, v_entry.status, false;
end $$;

-- Maakt een ronde in een keer aan. p_matches: [{"machine": uuid|null, "entries": [uuid, ...], "bye": bool}]
create function public.create_round(p_tournament uuid, p_round integer, p_matches jsonb)
returns void language plpgsql set search_path = '' as $$
declare t public.tournaments; m jsonb; e text; v_match uuid; v_pos integer := 0; v_seat integer; v_last integer; v_open integer;
begin
  select * into t from public.tournaments where id = p_tournament for update;
  if not found or t.status = 'afgelopen' then raise exception 'NIET_ACTIEF'; end if;
  select coalesce(max(round), 0), count(*) filter (where not done) into v_last, v_open
    from public.matches where tournament_id = p_tournament;
  if v_open > 0 then raise exception 'RONDE_NOG_OPEN'; end if;
  if p_round <> v_last + 1 then raise exception 'RONDE_BESTAAT_AL'; end if;
  for m in select * from jsonb_array_elements(p_matches) loop
    v_pos := v_pos + 1;
    v_seat := 0;
    insert into public.matches (tournament_id, round, position, machine_id, done)
      values (p_tournament, p_round, v_pos, (m ->> 'machine')::uuid, (m ->> 'bye')::boolean) returning id into v_match;
    for e in select jsonb_array_elements_text(m -> 'entries') loop
      v_seat := v_seat + 1;
      insert into public.match_players (match_id, entry_id, seat, place)
        values (v_match, e::uuid, v_seat, case when (m ->> 'bye')::boolean then 1 end);
    end loop;
  end loop;
  update public.tournaments set status = 'bezig', signup_open = false where id = p_tournament;
end $$;

-- Slaat de volgorde van een potje op (entry-id's van winnaar naar laatste), of wist die bij een lege lijst.
create function public.save_match(p_match uuid, p_order uuid[], p_only_open boolean)
returns void language plpgsql set search_path = '' as $$
declare m public.matches; v_status text; v_last integer; v_n integer;
begin
  select status into v_status from public.tournaments
    where id = (select tournament_id from public.matches where id = p_match) for update;
  select * into m from public.matches where id = p_match for update;
  if not found then raise exception 'POTJE_ONBEKEND'; end if;
  if v_status <> 'bezig' then raise exception 'NIET_ACTIEF'; end if;
  select max(round) into v_last from public.matches where tournament_id = m.tournament_id;
  if m.round <> v_last then raise exception 'RONDE_GESLOTEN'; end if;
  if p_only_open and m.done then raise exception 'AL_INGEVULD'; end if;
  if cardinality(p_order) = 0 then
    update public.match_players set place = null where match_id = p_match;
    update public.matches set done = false, updated_at = now() where id = p_match;
    return;
  end if;
  select count(*) into v_n from public.match_players where match_id = p_match and entry_id = any (p_order);
  if v_n <> cardinality(p_order)
     or v_n <> (select count(*) from public.match_players where match_id = p_match) then
    raise exception 'ONVOLLEDIG';
  end if;
  update public.match_players set place = array_position(p_order, entry_id) where match_id = p_match;
  update public.matches set done = true, updated_at = now() where id = p_match;
end $$;

-- Rondt af en legt eindstand en clubpunten vast. p_result: [{"entry": uuid, "position": int, "points": int}]
create function public.finish_tournament(p_tournament uuid, p_result jsonb)
returns void language plpgsql set search_path = '' as $$
begin
  update public.tournaments set status = 'afgelopen', signup_open = false, finished_at = now()
    where id = p_tournament and status = 'bezig';
  if not found then raise exception 'NIET_ACTIEF'; end if;
  update public.entries e set final_position = (r ->> 'position')::integer, club_points = (r ->> 'points')::integer
    from jsonb_array_elements(p_result) r
    where e.id = (r ->> 'entry')::uuid and e.tournament_id = p_tournament;
end $$;

do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

revoke execute on function public.hit, public.signup, public.create_round, public.save_match, public.finish_tournament
  from public, anon, authenticated;
grant execute on function public.hit, public.signup, public.create_round, public.save_match, public.finish_tournament
  to service_role;

insert into public.settings (key, value) values
  ('club', '{"adres": "Straevenweg, Weert", "wijk": "Industrieterrein Fatima", "openingstijden": "", "email": "", "telefoon": "", "instagram": "", "facebook": ""}');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('fotos', 'fotos', true, 4194304, array['image/webp', 'image/jpeg'])
  on conflict (id) do nothing;
