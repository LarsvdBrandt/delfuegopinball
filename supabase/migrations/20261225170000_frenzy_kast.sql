-- Flip Frenzy: op een kast loopt nooit meer dan een geloot potje
create or replace function public.frenzy_add(p_tournament uuid, p_last integer, p_matches jsonb, p_ends timestamptz default null)
returns void language plpgsql set search_path = '' as $$
declare t public.tournaments; m jsonb; e text; v_match uuid; v_pos integer := p_last; v_seat integer;
begin
  select * into t from public.tournaments where id = p_tournament for update;
  if not found or t.format <> 'frenzy' or t.status = 'afgelopen' then raise exception 'NIET_ACTIEF'; end if;
  if (select coalesce(max(position), 0) from public.matches where tournament_id = t.id and round = 1) <> p_last then raise exception 'NET_GELOOT'; end if;
  if exists (select 1 from public.matches where tournament_id = t.id and phase = 'finale') then raise exception 'NIET_ACTIEF'; end if;
  if t.status = 'gepland' then
    if p_ends is null then raise exception 'NIET_ACTIEF'; end if;
    update public.tournaments set status = 'bezig', signup_open = false, ends_at = p_ends where id = t.id;
  elsif t.ends_at <= now() then raise exception 'TIJD_OM'; end if;
  for m in select * from jsonb_array_elements(p_matches) loop
    v_pos := v_pos + 1; v_seat := 0;
    if exists (select 1 from public.matches o where o.tournament_id = t.id and o.machine_id = (m ->> 'machine')::uuid and not o.done) then raise exception 'NET_GELOOT'; end if;
    insert into public.matches (tournament_id, round, position, machine_id) values (t.id, 1, v_pos, (m ->> 'machine')::uuid) returning id into v_match;
    for e in select jsonb_array_elements_text(m -> 'entries') loop
      v_seat := v_seat + 1;
      if exists (select 1 from public.match_players x join public.matches o on o.id = x.match_id where x.entry_id = e::uuid and not o.done and o.id <> v_match)
        or not exists (select 1 from public.entries n where n.id = e::uuid and n.tournament_id = t.id and n.status = 'aangemeld') then raise exception 'NET_GELOOT'; end if;
      insert into public.match_players (match_id, entry_id, seat) values (v_match, e::uuid, v_seat);
    end loop;
  end loop;
end $$;
