-- Alleen spelers met een Match Play- of IFPA-nummer. De plek is berekend over de hele lijst.
drop function public.load_world(jsonb);
drop function public.search_world(text, integer);
drop function public.world_rank(integer[], integer[]);
drop table public.world;
create table public.world (
  key text primary key, -- m<Match Play-nummer> of i<IFPA-nummer>
  mp_id integer unique,
  ifpa_id integer,
  name text not null,
  rank integer not null,
  rating numeric(7, 2) not null,
  low numeric(7, 2) not null,
  last_on date,
  search text not null,
  seen date not null default current_date
);
create index world_rank_idx on public.world (rank);
create index world_ifpa_idx on public.world (ifpa_id);
create index world_search_idx on public.world using gin (search extensions.gin_trgm_ops);

create function public.load_world(p_rows jsonb) returns integer language plpgsql set search_path = '' as $$
declare n integer;
begin
  insert into public.world as w (key, mp_id, ifpa_id, name, rank, rating, low, last_on, search)
    select r ->> 0, nullif(r ->> 1, '')::integer, nullif(r ->> 2, '')::integer, r ->> 3, (r ->> 4)::integer, (r ->> 5)::numeric, (r ->> 6)::numeric,
      nullif(r ->> 7, '')::date, public.plain(r ->> 3)
    from jsonb_array_elements(p_rows) r
  on conflict (key) do update set ifpa_id = excluded.ifpa_id, name = excluded.name, rank = excluded.rank, rating = excluded.rating,
    low = excluded.low, last_on = excluded.last_on, search = excluded.search, seen = current_date;
  get diagnostics n = row_count;
  return n;
end $$;

create function public.search_world(p_q text, p_limit integer default 8) returns setof public.world language sql stable set search_path = '' as $$
  with q as (select trim(regexp_replace(public.plain(p_q), '[%_\\\s]+', ' ', 'g')) as q)
  select w.* from public.world w, q
  where length(q.q) > 2 and w.search like all (select '%' || x || '%' from regexp_split_to_table(q.q, ' ') x)
  order by (w.search = q.q) desc, (w.search like q.q || '%') desc, w.rank limit least(p_limit, 50)
$$;

-- Vage treffers alleen als er geen echte zijn.
create or replace function public.search_catalog(p_q text, p_limit integer default 20)
returns setof public.catalog language sql stable set search_path = '' as $$
  with q as (select trim(regexp_replace(public.plain(p_q), '[^a-z0-9]+', ' ', 'g')) as q),
  hits as (
    select c, q.q,
      public.plain(c.short_name) = q.q as short,
      (select bool_and(position(w in c.search) > 0) from regexp_split_to_table(q.q, ' ') w) as words,
      extensions.word_similarity(q.q, c.search) as near
    from public.catalog c, q where length(q.q) > 0
  ),
  found as (select *, bool_or(short or words) over () as exact from hits where short or words or near > 0.5)
  select (h.c).* from found h where h.short or h.words or not h.exact
  order by h.short desc, h.words desc, (position(h.q in (h.c).search) = 1) desc, h.near desc, (h.c).name, (h.c).year desc nulls last
  limit least(p_limit, 60)
$$;

alter table public.world enable row level security;
revoke all on public.world from anon, authenticated;
grant all on public.world to service_role;
revoke execute on function public.load_world, public.search_world, public.search_catalog from public, anon, authenticated;
grant execute on function public.load_world, public.search_world, public.search_catalog to service_role;
