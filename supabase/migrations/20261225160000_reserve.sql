-- Afgesloten map voor de dagelijkse reservekopie
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('reserve', 'reserve', false, 20971520, array['application/gzip']) on conflict (id) do nothing;
