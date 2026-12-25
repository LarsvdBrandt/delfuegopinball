-- ---------- Stempel van een toernooi: verandert bij elke wijziging ----------
-- Telefoons vragen alleen dit op en halen de pagina pas opnieuw als het anders is. xmin is nieuw bij elke wijziging van een rij.
create function public.stamp(p_tournament uuid) returns text language sql stable set search_path = '' as $$
  select md5(concat_ws('|', t.xmin,
    (select concat(count(*), ':', sum(hashtextextended(concat(e.id, e.xmin, p.xmin), 0))) from public.entries e left join public.players p on p.id = e.player_id where e.tournament_id = t.id),
    (select concat(count(*), ':', sum(hashtextextended(concat(m.id, m.xmin), 0))) from public.matches m where m.tournament_id = t.id),
    (select concat(count(*), ':', sum(hashtextextended(concat(x.match_id, x.entry_id, x.xmin), 0))) from public.match_players x join public.matches m on m.id = x.match_id where m.tournament_id = t.id),
    (select concat(count(*), ':', sum(hashtextextended(concat(s.id, s.xmin), 0))) from public.scores s where s.tournament_id = t.id),
    (select concat(count(*), ':', sum(hashtextextended(concat(k.id, k.xmin), 0))) from public.machines k where k.club_id = t.club_id)))
  from public.tournaments t where t.id = p_tournament
$$;
revoke execute on function public.stamp(uuid) from public, anon, authenticated;
grant execute on function public.stamp(uuid) to service_role;
