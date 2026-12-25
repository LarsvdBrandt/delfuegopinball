-- ---------- Wereldlijst licht inladen ----------
-- Eerst alles in een kladtabel zonder indexen, daarna in een keer omwisselen. Bijwerken per rij legt de kleine database plat.
create unlogged table public.world_next (like public.world including defaults);
alter table public.world_next enable row level security;
revoke all on public.world_next from anon, authenticated;
grant all on public.world_next to service_role;
drop function public.load_world(jsonb);

create function public.world_begin() returns void language sql security definer set search_path = '' as $$ truncate public.world_next $$;

create function public.world_add(p_rows jsonb) returns void language sql set search_path = '' as $$
  insert into public.world_next (key, mp_id, ifpa_id, name, rank, rating, low, last_on, search)
    select r ->> 0, nullif(r ->> 1, '')::integer, nullif(r ->> 2, '')::integer, r ->> 3, (r ->> 4)::integer, (r ->> 5)::numeric, (r ->> 6)::numeric,
      nullif(r ->> 7, '')::date, public.plain(r ->> 3)
    from jsonb_array_elements(p_rows) r
$$;

create function public.world_swap() returns integer language plpgsql security definer set search_path = '' set statement_timeout = '60s' as $$
declare n integer;
begin
  select count(*) into n from public.world_next;
  if n < 30000 then raise exception 'de wereldlijst is onvolledig'; end if;
  drop index public.world_rank_idx, public.world_ifpa_idx, public.world_search_idx;
  truncate public.world;
  insert into public.world select distinct on (key) * from public.world_next;
  create index world_rank_idx on public.world (rank);
  create index world_ifpa_idx on public.world (ifpa_id);
  create index world_search_idx on public.world using gin (search extensions.gin_trgm_ops);
  truncate public.world_next;
  return n;
end $$;
revoke execute on function public.world_begin, public.world_add, public.world_swap from public, anon, authenticated;
grant execute on function public.world_begin, public.world_add, public.world_swap to service_role;

-- Kenmerk van het laatst ingelezen bestand, zodat we niet elke dag hetzelfde inlezen.
alter table public.feeds add column mark text;

-- ---------- Clubavond ----------
alter table public.entries add column here boolean not null default false, add column paid boolean not null default false;

-- Een host mag een uitslag uit een vorige ronde verbeteren, zolang de finale niet is begonnen. Spelers alleen de lopende ronde.
create or replace function public.save_match(p_match uuid, p_order uuid[], p_only_open boolean)
returns void language plpgsql set search_path = '' as $$
declare m public.matches; v_status text; v_last integer; v_n integer;
begin
  select status into v_status from public.tournaments
    where id = (select tournament_id from public.matches where id = p_match) for update;
  select * into m from public.matches where id = p_match for update;
  if not found then raise exception 'POTJE_ONBEKEND'; end if;
  if v_status <> 'bezig' then raise exception 'NIET_ACTIEF'; end if;
  select max(round) into v_last from public.matches where tournament_id = m.tournament_id;
  if m.round <> v_last and (p_only_open or cardinality(p_order) = 0
     or exists (select 1 from public.matches where tournament_id = m.tournament_id and phase = 'finale')) then
    raise exception 'RONDE_GESLOTEN';
  end if;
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
