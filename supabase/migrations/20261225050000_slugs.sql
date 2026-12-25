-- Slug mag leeg blijven bij het toevoegen; de trigger vult hem dan.
alter table public.machines alter column slug set default '';
alter table public.players alter column slug set default '';
create or replace function public.machine_slug() returns trigger language plpgsql set search_path = '' as $$
declare base text := public.slugify(new.name); try text := base; n integer := 1;
begin
  if new.slug <> '' then return new; end if;
  while exists (select 1 from public.machines where slug = try) loop
    n := n + 1; try := base || '-' || n;
  end loop;
  new.slug := try;
  return new;
end $$;
create or replace function public.player_slug() returns trigger language plpgsql set search_path = '' as $$
begin
  new.slug := coalesce(nullif(new.slug, ''), public.slugify(new.name) || '-' || left(new.id::text, 4));
  return new;
end $$;
