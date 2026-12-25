-- ---------- Nummers alleen aan een bestaande speler hangen als een host het zegt ----------
-- Wie zich aanmeldt met een nummer en de naam van een bekende speler, krijgt dat nummer niet vanzelf. De host ziet de vraag.
alter table public.entries add column claim_ifpa integer, add column claim_mp integer;

drop function public.player_for(text, integer, integer);
create function public.player_for(p_name text, p_ifpa integer, p_mp integer, p_trust boolean default true) returns uuid language plpgsql set search_path = '' as $$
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
  elsif p_trust then
    update public.players p set
      ifpa_id = coalesce(p.ifpa_id, case when not exists (select 1 from public.players o where o.ifpa_id = p_ifpa) then p_ifpa end),
      mp_id = coalesce(p.mp_id, case when not exists (select 1 from public.players o where o.mp_id = p_mp) then p_mp end)
      where p.id = v;
  end if;
  return v;
end $$;

create or replace function public.enroll(p_tournament uuid, p_name text, p_ifpa integer, p_mp integer, p_by_staff boolean)
returns table (entry_id uuid, entry_status text, already boolean) language plpgsql set search_path = '' as $$
declare t public.tournaments; v_player uuid; v_entry public.entries; v_count integer; v_status text;
begin
  select * into t from public.tournaments where id = p_tournament for update;
  if not found then raise exception 'TOERNOOI_ONBEKEND'; end if;
  if t.status = 'afgelopen' then raise exception 'AFGELOPEN'; end if;
  if not p_by_staff and (t.status <> 'gepland' or not t.signup_open or not t.visible) then raise exception 'INSCHRIJVING_DICHT'; end if;
  -- Wie nu nog binnenkomt, wordt in een lopend schema nooit meer ingedeeld. Alleen een verse loting kan nog over.
  if t.status = 'bezig' and exists (select 1 from public.matches m where m.tournament_id = t.id and m.phase = 'finale'
      and (t.format <> 'afval' or m.round > 1 or (m.done and (select count(*) from public.match_players x where x.match_id = m.id) > 1))) then
    raise exception 'SCHEMA_LOOPT';
  end if;
  v_player := public.player_for(p_name, p_ifpa, p_mp, p_by_staff);
  select * into v_entry from public.entries e where e.tournament_id = p_tournament and e.player_id = v_player;
  if found then
    return query select v_entry.id, v_entry.status, true;
    return;
  end if;
  select count(*) into v_count from public.entries e where e.tournament_id = p_tournament and e.status = 'aangemeld';
  v_status := case when t.max_players is not null and v_count >= t.max_players then 'wachtlijst' else 'aangemeld' end;
  insert into public.entries (tournament_id, player_id, name, status, claim_ifpa, claim_mp)
    select p_tournament, v_player, p_name, v_status,
      case when p.ifpa_id is null then p_ifpa end, case when p.mp_id is null then p_mp end
      from public.players p where p.id = v_player
    returning * into v_entry;
  return query select v_entry.id, v_entry.status, false;
end $$;

-- ---------- Wachtlijst schuift door als er meer mensen in mogen ----------
create function public.fill_up(p_tournament uuid) returns setof text language plpgsql set search_path = '' as $$
declare t public.tournaments; v_count integer;
begin
  select * into t from public.tournaments where id = p_tournament for update;
  if not found or t.status <> 'gepland' then return; end if;
  select count(*) into v_count from public.entries where tournament_id = t.id and status = 'aangemeld';
  return query update public.entries e set status = 'aangemeld' where e.id in (
    select w.id from public.entries w where w.tournament_id = t.id and w.status = 'wachtlijst' order by w.created_at
      limit case when t.max_players is null then null else greatest(0, t.max_players - v_count) end
  ) returning e.name;
end $$;

-- ---------- De laatste ronde terugdraaien, zolang er nog niets is gespeeld ----------
create function public.undo_round(p_tournament uuid) returns integer language plpgsql set search_path = '' as $$
declare t public.tournaments; v_last integer;
begin
  select * into t from public.tournaments where id = p_tournament for update;
  if not found or t.status <> 'bezig' then raise exception 'NIET_ACTIEF'; end if;
  select max(round) into v_last from public.matches where tournament_id = t.id;
  if v_last is null or (v_last = 1 and t.format not in ('highscore', 'pingolf')) then raise exception 'EERSTE_RONDE'; end if;
  if exists (select 1 from public.matches m where m.tournament_id = t.id and m.round = v_last and m.done
      and (select count(*) from public.match_players x where x.match_id = m.id) > 1) then raise exception 'RONDE_GESPEELD'; end if;
  delete from public.matches where tournament_id = t.id and round = v_last;
  return v_last;
end $$;

-- ---------- Naam weghalen, nu ook uit de opgeslagen stand van Match Play ----------
create or replace function public.forget_player(p_player uuid) returns void language plpgsql set search_path = '' as $$
declare p public.players; v_names text[];
begin
  select * into p from public.players where id = p_player;
  select array_agg(distinct lower(trim(n))) into v_names from (
    select p.name union all select name from public.entries where player_id = p_player union all select name from public.records where player_id = p_player
  ) x(n);
  update public.tournaments t set matchplay_snapshot = jsonb_set(t.matchplay_snapshot, '{standings}', (
      select coalesce(jsonb_agg(case when lower(trim(s ->> 'name')) = any (v_names) or s ->> 'ifpa' = p.ifpa_id::text or s ->> 'mp' = p.mp_id::text
        then (s - 'ifpa' - 'mp') || '{"name": "Anoniem"}' else s end order by o), '[]')
      from jsonb_array_elements(t.matchplay_snapshot -> 'standings') with ordinality x(s, o)))
    where jsonb_typeof(t.matchplay_snapshot -> 'standings') = 'array'
      and exists (select 1 from public.entries e where e.tournament_id = t.id and e.player_id = p_player);
  update public.entries set name = 'Anoniem', claim_ifpa = null, claim_mp = null where player_id = p_player;
  update public.records set name = 'Anoniem', photo = null where player_id = p_player;
  update public.players set name = 'Anoniem', slug = 'anoniem-' || left(id::text, 8), hidden = true, ifpa_id = null, mp_id = null,
    ifpa_rank = null, ifpa_points = null, country = null where id = p_player;
end $$;

revoke execute on function public.player_for(text, integer, integer, boolean), public.fill_up(uuid), public.undo_round(uuid) from public, anon, authenticated;
grant execute on function public.player_for(text, integer, integer, boolean), public.fill_up(uuid), public.undo_round(uuid) to service_role;
