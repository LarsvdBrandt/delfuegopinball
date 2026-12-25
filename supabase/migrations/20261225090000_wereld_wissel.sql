-- ---------- Wereldlijst wisselen zonder dat iemand hoeft te wachten ----------
-- Twee tabellen: de site leest de ene via de view world, de andere wordt gevuld en geindexeerd. Pas daarna gaat de wijzer om.
drop function public.search_world(text, integer);
drop table public.world_next;
alter table public.world rename to world_a;
alter index public.world_rank_idx rename to world_a_rank_idx;
alter index public.world_ifpa_idx rename to world_a_ifpa_idx;
alter index public.world_search_idx rename to world_a_search_idx;
alter table public.world_a drop constraint world_pkey, drop constraint world_mp_id_key;
create unique index world_a_key_idx on public.world_a (key);
create index world_a_mp_idx on public.world_a (mp_id);
create table public.world_b (like public.world_a including defaults);
alter table public.world_b enable row level security;
revoke all on public.world_b from anon, authenticated;
grant all on public.world_b to service_role;
create view public.world with (security_invoker = true) as select * from public.world_a;
revoke all on public.world from anon, authenticated;
grant select on public.world to service_role;

create function public.search_world(p_q text, p_limit integer default 8) returns setof public.world language sql stable set search_path = '' as $$
  with q as (select trim(regexp_replace(public.plain(p_q), '[%_\\\s]+', ' ', 'g')) as q)
  select w.* from public.world w, q
  where length(q.q) > 2 and w.search like all (select '%' || x || '%' from regexp_split_to_table(q.q, ' ') x)
  order by (w.search = q.q) desc, (w.search like q.q || '%') desc, w.rank limit least(p_limit, 50)
$$;

-- De tabel die nu niet in gebruik is.
create function public.world_spare() returns text language sql stable set search_path = '' as $$
  select case when pg_catalog.pg_get_viewdef('public.world'::regclass) like '%world\_a%' then 'world_b' else 'world_a' end
$$;

create or replace function public.world_begin() returns void language plpgsql security definer set search_path = '' as $$
declare t text := public.world_spare(); i text;
begin
  foreach i in array array['key', 'mp', 'rank', 'ifpa', 'search'] loop execute format('drop index if exists public.%I', t || '_' || i || '_idx'); end loop;
  execute format('truncate public.%I', t);
end $$;

create or replace function public.world_add(p_rows jsonb) returns void language plpgsql set search_path = '' as $$
begin
  execute format($q$
    insert into public.%I (key, mp_id, ifpa_id, name, rank, rating, low, last_on, search)
      select r ->> 0, nullif(r ->> 1, '')::integer, nullif(r ->> 2, '')::integer, r ->> 3, (r ->> 4)::integer, (r ->> 5)::numeric, (r ->> 6)::numeric,
        nullif(r ->> 7, '')::date, public.plain(r ->> 3)
      from jsonb_array_elements($1) r $q$, public.world_spare()) using p_rows;
end $$;

create or replace function public.world_swap() returns integer language plpgsql security definer set search_path = '' set statement_timeout = '60s' set lock_timeout = '5s' as $$
declare t text := public.world_spare(); n integer;
begin
  execute format('select count(*) from public.%I', t) into n;
  if n < 30000 then raise exception 'de wereldlijst is onvolledig'; end if;
  execute format('create unique index %I on public.%I (key)', t || '_key_idx', t); -- dubbele rijen: dan blijft de oude lijst staan
  execute format('create index %I on public.%I (mp_id)', t || '_mp_idx', t);
  execute format('create index %I on public.%I (rank)', t || '_rank_idx', t);
  execute format('create index %I on public.%I (ifpa_id)', t || '_ifpa_idx', t);
  execute format('create index %I on public.%I using gin (search extensions.gin_trgm_ops)', t || '_search_idx', t);
  execute format('analyze public.%I', t);
  execute format('create or replace view public.world with (security_invoker = true) as select * from public.%I', t);
  return n;
end $$;
revoke execute on function public.world_begin, public.world_add, public.world_swap, public.world_spare, public.search_world from public, anon, authenticated;
grant execute on function public.world_begin, public.world_add, public.world_swap, public.world_spare, public.search_world to service_role;
