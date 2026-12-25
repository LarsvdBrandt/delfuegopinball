-- Van een clubsite naar een flipperorganisatie: clubs, kastenregister, spelersprofielen,
-- records op echte kasten, meer spelvormen, finales en dagelijkse externe gegevens.

create extension if not exists pg_trgm with schema extensions;
create extension if not exists unaccent with schema extensions;

create function public.plain(p text) returns text language sql stable set search_path = '' as
$$ select lower(extensions.unaccent('extensions.unaccent'::regdictionary, coalesce(p, ''))) $$;

create function public.slugify(p text) returns text language sql stable set search_path = '' as
$$ select coalesce(nullif(left(trim(both '-' from regexp_replace(public.plain(p), '[^a-z0-9]+', '-', 'g')), 50), ''), 'x') $$;

-- ---------- Clubs ----------
create table public.clubs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null check (length(name) between 2 and 60),
  city text not null default '',
  country text not null default 'NL' check (country ~ '^[A-Z]{2}$'),
  address text not null default '',
  area text not null default '',
  hours text not null default '',
  email text not null default '',
  phone text not null default '',
  website text not null default '',
  instagram text not null default '',
  facebook text not null default '',
  status text not null default 'aangevraagd' check (status in ('aangevraagd', 'actief', 'uit')),
  -- Alleen voor de beheerder van de site, nooit tonen.
  contact_name text not null default '',
  contact_email text not null default '',
  created_at timestamptz not null default now()
);
insert into public.clubs (slug, name, city, address, area, hours, email, phone, instagram, facebook, status)
  select 'del-fuego', 'Del Fuego Pinball', 'Weert', coalesce(value ->> 'adres', ''), coalesce(value ->> 'wijk', ''),
    coalesce(value ->> 'openingstijden', ''), coalesce(value ->> 'email', ''), coalesce(value ->> 'telefoon', ''),
    coalesce(value ->> 'instagram', ''), coalesce(value ->> 'facebook', ''), 'actief'
  from public.settings where key = 'club';

create function public.home_club() returns uuid language sql stable set search_path = '' as
$$ select id from public.clubs where slug = 'del-fuego' $$;

alter table public.staff add column club_id uuid references public.clubs (id) on delete cascade;
update public.staff set club_id = public.home_club();
alter table public.staff alter column club_id set not null, alter column club_id set default public.home_club();
alter table public.staff drop constraint staff_role_check;
alter table public.staff add constraint staff_role_check check (role in ('eigenaar', 'beheerder', 'host'));

-- ---------- Kastenregister (OPDB) ----------
create table public.catalog (
  opdb_id text primary key,
  group_id text not null,
  name text not null,
  short_name text,
  maker text,
  year integer,
  kind text,          -- em, ss, me
  display text,       -- reels, alphanumeric, dmd, lcd
  players integer,
  designer text,
  image text,         -- adres van de backglass, zonder maat: https://img.opdb.org/<id>
  ipdb_id integer,
  links jsonb not null default '{}',
  search text not null
);
create index catalog_search_idx on public.catalog using gin (search extensions.gin_trgm_ops);
create index catalog_group_idx on public.catalog (group_id);

create table public.tips (
  id integer primary key,
  opdb_id text not null,
  text text not null,
  votes integer not null default 0
);
create index tips_opdb_idx on public.tips (opdb_id);

-- Zoekt op naam, afkorting, fabrikant en jaar door elkaar, en vergeeft typefouten.
create function public.search_catalog(p_q text, p_limit integer default 20)
returns setof public.catalog language sql stable set search_path = '' as $$
  with q as (select trim(regexp_replace(public.plain(p_q), '[^a-z0-9]+', ' ', 'g')) as q),
  hits as (
    select c, q.q,
      public.plain(c.short_name) = q.q as short,
      (select bool_and(position(w in c.search) > 0) from regexp_split_to_table(q.q, ' ') w) as words,
      extensions.word_similarity(q.q, c.search) as near
    from public.catalog c, q where length(q.q) > 0
  )
  select (h.c).* from hits h where h.short or h.words or h.near > 0.55
  order by h.short desc, h.words desc, (position(h.q in (h.c).search) = 1) desc, h.near desc,
    (h.c).name, (h.c).year desc nulls last
  limit least(p_limit, 60)
$$;

-- ---------- Kasten in de zaal ----------
alter table public.machines add column club_id uuid references public.clubs (id) on delete cascade;
update public.machines set club_id = public.home_club();
alter table public.machines alter column club_id set not null, alter column club_id set default public.home_club();
alter table public.machines add column slug text;

create function public.machine_slug() returns trigger language plpgsql set search_path = '' as $$
declare base text := public.slugify(new.name); try text := base; n integer := 1;
begin
  if new.slug is not null then return new; end if;
  while exists (select 1 from public.machines where slug = try) loop
    n := n + 1; try := base || '-' || n;
  end loop;
  new.slug := try;
  return new;
end $$;
create trigger machine_slug before insert on public.machines for each row execute function public.machine_slug();
update public.machines set slug = public.slugify(name) || '-' || left(id::text, 4) where slug is null;
alter table public.machines alter column slug set not null, add constraint machines_slug_key unique (slug);
create index machines_club_idx on public.machines (club_id);

-- ---------- Spelers ----------
alter table public.players add column slug text, add column mp_id integer unique, add column hidden boolean not null default false,
  add column country text;
create function public.player_slug() returns trigger language plpgsql set search_path = '' as $$
begin
  new.slug := coalesce(new.slug, public.slugify(new.name) || '-' || left(new.id::text, 4));
  return new;
end $$;
create trigger player_slug before insert on public.players for each row execute function public.player_slug();
update public.players set slug = public.slugify(name) || '-' || left(id::text, 4);
alter table public.players alter column slug set not null, add constraint players_slug_key unique (slug);

-- Wereldwijde Match Play-ratings, uit hun openbare export. De plek is het aantal spelers erboven plus 1.
create table public.world (
  mp_id integer primary key,
  name text not null,
  ifpa_id integer,
  rating numeric(7, 2) not null,
  rd numeric(6, 2) not null,
  low numeric(7, 2) not null,
  last_on date,
  search text not null
);
create index world_low_idx on public.world (low desc);
create index world_ifpa_idx on public.world (ifpa_id);
create index world_search_idx on public.world using gin (search extensions.gin_trgm_ops);

create function public.load_world(p_rows jsonb) returns integer language plpgsql set search_path = '' as $$
declare n integer;
begin
  insert into public.world as w (mp_id, name, ifpa_id, rating, rd, low, last_on, search)
    select (r ->> 0)::integer, r ->> 1, nullif(r ->> 2, '')::integer, (r ->> 3)::numeric, (r ->> 4)::numeric, (r ->> 5)::numeric,
      nullif(r ->> 6, '')::date, public.plain(r ->> 1)
    from jsonb_array_elements(p_rows) r
  on conflict (mp_id) do update set name = excluded.name, ifpa_id = excluded.ifpa_id, rating = excluded.rating,
    rd = excluded.rd, low = excluded.low, last_on = excluded.last_on, search = excluded.search
    where (w.name, w.ifpa_id, w.rating, w.rd, w.low, w.last_on)
      is distinct from (excluded.name, excluded.ifpa_id, excluded.rating, excluded.rd, excluded.low, excluded.last_on);
  get diagnostics n = row_count;
  return n;
end $$;

create function public.search_world(p_q text, p_limit integer default 8)
returns table (mp_id integer, name text, ifpa_id integer, rating numeric, low numeric, rank bigint)
language sql stable set search_path = '' as $$
  with q as (select trim(public.plain(p_q)) as q),
  hits as (
    select w.* from public.world w, q
    where length(q.q) > 2 and (select bool_and(position(x in w.search) > 0) from regexp_split_to_table(q.q, '\s+') x)
      and w.search like '%' || replace(replace(split_part(q.q, ' ', 1), '%', ''), '_', '') || '%'
    order by (w.search = q.q) desc, (position(q.q in w.search) = 1) desc, w.low desc limit least(p_limit, 50)
  )
  select h.mp_id, h.name, h.ifpa_id, h.rating, h.low, (select count(*) + 1 from public.world x where x.low > h.low) from hits h
  order by h.low desc
$$;

create function public.world_rank(p_mp integer[], p_ifpa integer[])
returns table (mp_id integer, ifpa_id integer, rating numeric, low numeric, last_on date, rank bigint)
language sql stable set search_path = '' as $$
  select w.mp_id, w.ifpa_id, w.rating, w.low, w.last_on, (select count(*) + 1 from public.world x where x.low > w.low)
  from public.world w where w.mp_id = any (p_mp) or w.ifpa_id = any (p_ifpa)
$$;

-- Vindt een speler terug op nummer of naam, of maakt hem aan.
create function public.player_for(p_name text, p_ifpa integer, p_mp integer) returns uuid language plpgsql set search_path = '' as $$
declare v uuid;
begin
  if p_ifpa is not null then select id into v from public.players where ifpa_id = p_ifpa; end if;
  if v is null and p_mp is not null then select id into v from public.players where mp_id = p_mp; end if;
  if v is null then
    select id into v from public.players
      where lower(name) = lower(p_name) and (p_ifpa is null or ifpa_id is null) and (p_mp is null or mp_id is null)
      order by created_at limit 1;
  end if;
  if v is null then
    insert into public.players (name, ifpa_id, mp_id) values (p_name, p_ifpa, p_mp) returning id into v;
  else
    update public.players p set
      ifpa_id = coalesce(p.ifpa_id, case when not exists (select 1 from public.players o where o.ifpa_id = p_ifpa) then p_ifpa end),
      mp_id = coalesce(p.mp_id, case when not exists (select 1 from public.players o where o.mp_id = p_mp) then p_mp end)
      where p.id = v;
  end if;
  return v;
end $$;

-- ---------- Toernooien ----------
alter table public.tournaments add column club_id uuid references public.clubs (id) on delete cascade;
update public.tournaments set club_id = public.home_club();
alter table public.tournaments alter column club_id set not null, alter column club_id set default public.home_club();
alter table public.tournaments add column fee text not null default '' check (length(fee) <= 40),
  add column options jsonb not null default '{}';
alter table public.tournaments drop constraint tournaments_format_check;
alter table public.tournaments add constraint tournaments_format_check
  check (format in ('matchplay', 'strikes', 'highscore', 'pingolf', 'afval'));
create index tournaments_club_idx on public.tournaments (club_id, starts_at desc);
alter table public.matches add column phase text not null default 'voorronde' check (phase in ('voorronde', 'finale'));

create function public.enroll(p_tournament uuid, p_name text, p_ifpa integer, p_mp integer, p_by_staff boolean)
returns table (entry_id uuid, entry_status text, already boolean) language plpgsql set search_path = '' as $$
declare t public.tournaments; v_player uuid; v_entry public.entries; v_count integer; v_status text;
begin
  select * into t from public.tournaments where id = p_tournament for update;
  if not found then raise exception 'TOERNOOI_ONBEKEND'; end if;
  if t.status = 'afgelopen' then raise exception 'AFGELOPEN'; end if;
  if not p_by_staff and (t.status <> 'gepland' or not t.signup_open or not t.visible) then raise exception 'INSCHRIJVING_DICHT'; end if;
  v_player := public.player_for(p_name, p_ifpa, p_mp);
  select * into v_entry from public.entries e where e.tournament_id = p_tournament and e.player_id = v_player;
  if found then
    return query select v_entry.id, v_entry.status, true;
    return;
  end if;
  select count(*) into v_count from public.entries e where e.tournament_id = p_tournament and e.status = 'aangemeld';
  v_status := case when t.max_players is not null and v_count >= t.max_players then 'wachtlijst' else 'aangemeld' end;
  insert into public.entries (tournament_id, player_id, name, status)
    values (p_tournament, v_player, p_name, v_status) returning * into v_entry;
  return query select v_entry.id, v_entry.status, false;
end $$;

-- Haalt een speler eruit. De eerste van de wachtlijst schuift vanzelf door; geeft diens naam terug.
create function public.withdraw(p_entry uuid) returns text language plpgsql set search_path = '' as $$
declare e public.entries; t public.tournaments; v_name text; v_count integer;
begin
  select * into t from public.tournaments where id = (select tournament_id from public.entries where id = p_entry) for update;
  if not found then raise exception 'TOERNOOI_ONBEKEND'; end if;
  if t.status <> 'gepland' then raise exception 'AL_BEGONNEN'; end if;
  delete from public.entries where id = p_entry returning * into e;
  select count(*) into v_count from public.entries where tournament_id = t.id and status = 'aangemeld';
  if e.status = 'aangemeld' and t.max_players is not null and v_count < t.max_players then
    update public.entries set status = 'aangemeld' where id = (
      select id from public.entries where tournament_id = t.id and status = 'wachtlijst' order by created_at limit 1
    ) returning name into v_name;
  end if;
  delete from public.players p where p.id = e.player_id and p.ifpa_id is null and p.mp_id is null
    and not exists (select 1 from public.entries x where x.player_id = p.id)
    and not exists (select 1 from public.records r where r.player_id = p.id);
  return v_name;
end $$;

-- Als create_round, maar met een fase erbij voor de finale.
create function public.add_round(p_tournament uuid, p_round integer, p_phase text, p_matches jsonb)
returns void language plpgsql set search_path = '' as $$
begin
  perform public.create_round(p_tournament, p_round, p_matches);
  update public.matches set phase = p_phase where tournament_id = p_tournament and round = p_round;
end $$;

-- ---------- Records op echte kasten ----------
create table public.records (
  id uuid primary key default gen_random_uuid(),
  machine_id uuid not null references public.machines (id) on delete cascade,
  player_id uuid references public.players (id) on delete cascade,
  name text not null check (length(name) between 2 and 40),
  score bigint not null check (score > 0),
  photo text,
  status text not null default 'nieuw' check (status in ('nieuw', 'goed', 'af')),
  created_at timestamptz not null default now()
);
create index records_machine_idx on public.records (machine_id, status, score desc);
create index records_player_idx on public.records (player_id);

create function public.approve_record(p_record uuid) returns void language plpgsql set search_path = '' as $$
declare r public.records;
begin
  select * into r from public.records where id = p_record for update;
  if not found then raise exception 'SCORE_ONBEKEND'; end if;
  update public.records set status = 'goed', player_id = coalesce(r.player_id, public.player_for(r.name, null, null)) where id = p_record;
end $$;

-- Voegt een dubbele speler samen met een andere.
create function public.merge_players(p_from uuid, p_to uuid) returns void language plpgsql set search_path = '' as $$
declare f public.players;
begin
  if p_from = p_to then raise exception 'ZELFDE_SPELER'; end if;
  select * into f from public.players where id = p_from for update;
  if not found or not exists (select 1 from public.players where id = p_to) then raise exception 'SPELER_ONBEKEND'; end if;
  if exists (select 1 from public.entries a join public.entries b on a.tournament_id = b.tournament_id
             where a.player_id = p_from and b.player_id = p_to) then raise exception 'SPEELDEN_SAMEN'; end if;
  update public.entries set player_id = p_to where player_id = p_from;
  update public.records set player_id = p_to where player_id = p_from;
  delete from public.players where id = p_from;
  update public.players set ifpa_id = coalesce(ifpa_id, f.ifpa_id), mp_id = coalesce(mp_id, f.mp_id) where id = p_to;
end $$;

-- ---------- Dagelijkse gegevens van buiten ----------
create table public.feeds (
  key text primary key,
  value jsonb not null default 'null',
  count integer not null default 0,
  ok_at timestamptz,
  tried_at timestamptz,
  error text
);
insert into public.feeds (key, value, count, ok_at)
  select 'ifpa_buurt', value, jsonb_array_length(value), updated_at from public.settings
  where key = 'ifpa_nearby' and jsonb_typeof(value) = 'array';

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('scores', 'scores', false, 4194304, array['image/webp', 'image/jpeg']) on conflict (id) do nothing;

do $$
declare t text; f text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
  for f in select p.oid::regprocedure::text from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to service_role', f);
  end loop;
end $$;
