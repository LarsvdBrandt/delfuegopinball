-- De pagina vraagt eerst de stempel op en dan pas het toernooi. Verandert er iets tussendoor, dan is de stempel ouder dan de
-- pagina en komt er vanzelf een verversing achteraan. Andersom zou een scherm op de oude stand blijven staan.
create function public.stamp_for(p_key text) returns text language sql stable set search_path = '' as $$
  select public.stamp(t.id) from public.tournaments t where t.slug = p_key or t.score_key = p_key or t.id::text = p_key limit 1
$$;
revoke execute on function public.stamp_for(text) from public, anon, authenticated;
grant execute on function public.stamp_for(text) to service_role;
