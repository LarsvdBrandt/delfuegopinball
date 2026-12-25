-- Beste score per speler per kast, uit ingestuurde scores en uit highscore-toernooien.
create view public.best_scores with (security_invoker = true) as
  select distinct on (x.machine_id, coalesce(x.player_id::text, lower(x.name)))
    x.machine_id, x.player_id, x.name, x.score, x.at, x.source
  from (
    select machine_id, player_id, name, score, created_at as at, 'inzending' as source from public.records where status = 'goed'
    union all
    select s.machine_id, e.player_id, e.name, s.score, s.created_at, 'toernooi'
      from public.scores s join public.entries e on e.id = s.entry_id join public.tournaments t on t.id = s.tournament_id
      where t.visible and t.format = 'highscore'
  ) x
  order by x.machine_id, coalesce(x.player_id::text, lower(x.name)), x.score desc;
revoke all on public.best_scores from anon, authenticated;
grant select on public.best_scores to service_role;

-- Haalt iemands naam overal weg, op verzoek.
create function public.forget_player(p_player uuid) returns void language plpgsql set search_path = '' as $$
begin
  update public.entries set name = 'Anoniem' where player_id = p_player;
  update public.records set name = 'Anoniem', photo = null where player_id = p_player;
  update public.players set name = 'Anoniem', slug = 'anoniem-' || left(id::text, 8), hidden = true, ifpa_id = null, mp_id = null,
    ifpa_rank = null, ifpa_points = null, country = null where id = p_player;
end $$;

-- Naam wijzigen, ook in de toernooien van deze speler.
create function public.rename_player(p_player uuid, p_name text) returns void language plpgsql set search_path = '' as $$
begin
  update public.players set name = p_name, slug = public.slugify(p_name) || '-' || left(id::text, 4) where id = p_player;
  update public.entries set name = p_name where player_id = p_player;
  update public.records set name = p_name where player_id = p_player;
end $$;
revoke execute on function public.forget_player, public.rename_player from public, anon, authenticated;
grant execute on function public.forget_player, public.rename_player to service_role;
