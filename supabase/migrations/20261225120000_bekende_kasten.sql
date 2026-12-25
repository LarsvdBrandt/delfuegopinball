-- De bekendste kasten: waar spelers de meeste tips over delen en op stemmen (PinTips). Per kast een uitvoering.
create function public.popular_catalog(p_limit integer default 24) returns setof public.catalog language sql stable set search_path = '' as $$
  with s as (select split_part(opdb_id, '-', 1) as g, sum(votes) + count(*) as n from public.tips group by 1 order by 2 desc limit least(p_limit, 100))
  select c.* from s join lateral (
    select * from public.catalog x where x.group_id = s.g order by (x.image is null), x.year nulls last, length(x.name), x.opdb_id limit 1
  ) c on true order by s.n desc, c.name
$$;
revoke execute on function public.popular_catalog from public, anon, authenticated;
grant execute on function public.popular_catalog to service_role;
