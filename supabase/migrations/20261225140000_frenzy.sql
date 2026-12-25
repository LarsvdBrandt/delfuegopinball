-- ---------- Flip Frenzy: doorspelen tot de tijd om is ----------
alter table public.tournaments drop constraint tournaments_format_check;
alter table public.tournaments add constraint tournaments_format_check
  check (format in ('matchplay', 'strikes', 'highscore', 'pingolf', 'afval', 'frenzy'));
alter table public.tournaments add column ends_at timestamptz;
-- Wanneer het potje klaar was. Een uitslag verbeteren verandert dit niet, anders schuift iemand in de rij.
alter table public.matches add column finished_at timestamptz;

create function public.keep_finished() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.done and new.finished_at is null then new.finished_at := now(); end if;
  if not new.done then new.finished_at := null; end if;
  return new;
end $$;
create trigger matches_finished before insert or update of done on public.matches for each row execute function public.keep_finished();

-- Zet nieuwe potjes klaar. p_last is het laatste potje dat de beller zag; is er intussen al geloot, dan moet hij opnieuw kijken.
create function public.frenzy_add(p_tournament uuid, p_last integer, p_matches jsonb, p_ends timestamptz default null)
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
    insert into public.matches (tournament_id, round, position, machine_id) values (t.id, 1, v_pos, (m ->> 'machine')::uuid) returning id into v_match;
    for e in select jsonb_array_elements_text(m -> 'entries') loop
      v_seat := v_seat + 1;
      if exists (select 1 from public.match_players x join public.matches o on o.id = x.match_id where x.entry_id = e::uuid and not o.done and o.id <> v_match)
        or not exists (select 1 from public.entries n where n.id = e::uuid and n.tournament_id = t.id and n.status = 'aangemeld') then raise exception 'NET_GELOOT'; end if;
      insert into public.match_players (match_id, entry_id, seat) values (v_match, e::uuid, v_seat);
    end loop;
  end loop;
end $$;
revoke execute on function public.frenzy_add(uuid, integer, jsonb, timestamptz), public.keep_finished() from public, anon, authenticated;
grant execute on function public.frenzy_add(uuid, integer, jsonb, timestamptz) to service_role;
