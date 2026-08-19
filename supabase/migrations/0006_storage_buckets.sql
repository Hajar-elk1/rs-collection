-- =========================================================================
-- 0006  Storage
--
-- Product photography is marketing material, so the bucket is public-read.
-- Writing is restricted to administrators. No bucket contains customer data.
-- =========================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'products', 'products', true, 5242880,
  array['image/jpeg','image/png','image/webp','image/avif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'campaign', 'campaign', true, 52428800,
  array['image/jpeg','image/png','image/webp','image/avif','video/mp4','video/webm']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public read product media"  on storage.objects;
create policy "public read product media" on storage.objects
  for select to anon, authenticated
  using (bucket_id in ('products','campaign'));

drop policy if exists "admin write product media" on storage.objects;
create policy "admin write product media" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('products','campaign') and public.is_admin());

drop policy if exists "admin update product media" on storage.objects;
create policy "admin update product media" on storage.objects
  for update to authenticated
  using (bucket_id in ('products','campaign') and public.is_admin());

drop policy if exists "admin delete product media" on storage.objects;
create policy "admin delete product media" on storage.objects
  for delete to authenticated
  using (bucket_id in ('products','campaign') and public.is_admin());
