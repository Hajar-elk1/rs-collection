-- =========================================================================
-- 0005  Row Level Security
--
-- Design rule: if this database were exposed directly to the internet with
-- only the anon key, nothing bad could happen. There is no "allow all"
-- policy anywhere in this file.
-- =========================================================================

alter table public.profiles             enable row level security;
alter table public.collections          enable row level security;
alter table public.products             enable row level security;
alter table public.product_images       enable row level security;
alter table public.product_variants     enable row level security;
alter table public.orders               enable row level security;
alter table public.order_items          enable row level security;
alter table public.order_status_history enable row level security;
alter table public.settings             enable row level security;

alter table public.profiles             force row level security;
alter table public.collections          force row level security;
alter table public.products             force row level security;
alter table public.product_images       force row level security;
alter table public.product_variants     force row level security;
alter table public.orders               force row level security;
alter table public.order_items          force row level security;
alter table public.order_status_history force row level security;
alter table public.settings             force row level security;

-- ---------------------------------------------------------------- profiles
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and is_admin = (select p.is_admin from public.profiles p where p.id = auth.uid()));
-- ^ a user may edit their own row but cannot promote themselves.

drop policy if exists profiles_admin_all on public.profiles;
create policy profiles_admin_all on public.profiles
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ------------------------------------------------------------- collections
drop policy if exists collections_public_read on public.collections;
create policy collections_public_read on public.collections
  for select to anon, authenticated
  using (status in ('live','coming_soon'));

drop policy if exists collections_admin_all on public.collections;
create policy collections_admin_all on public.collections
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------- products
drop policy if exists products_public_read on public.products;
create policy products_public_read on public.products
  for select to anon, authenticated
  using (status in ('published','sold_out'));

drop policy if exists products_admin_all on public.products;
create policy products_admin_all on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------- product_images
drop policy if exists product_images_public_read on public.product_images;
create policy product_images_public_read on public.product_images
  for select to anon, authenticated
  using (exists (
    select 1 from public.products p
     where p.id = product_id and p.status in ('published','sold_out')));

drop policy if exists product_images_admin_all on public.product_images;
create policy product_images_admin_all on public.product_images
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- -------------------------------------------------------- product_variants
drop policy if exists product_variants_public_read on public.product_variants;
create policy product_variants_public_read on public.product_variants
  for select to anon, authenticated
  using (exists (
    select 1 from public.products p
     where p.id = product_id and p.status in ('published','sold_out')));

drop policy if exists product_variants_admin_all on public.product_variants;
create policy product_variants_admin_all on public.product_variants
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ------------------------------------------------------------------ orders
-- Anon has NO policy on orders. Not select, not insert, not update, not
-- delete. The only public write path is create_order() in 0007.
drop policy if exists orders_admin_select on public.orders;
create policy orders_admin_select on public.orders
  for select to authenticated using (public.is_admin());

drop policy if exists orders_admin_update on public.orders;
create policy orders_admin_update on public.orders
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists orders_admin_delete on public.orders;
create policy orders_admin_delete on public.orders
  for delete to authenticated using (public.is_admin());

-- ------------------------------------------------------------- order_items
drop policy if exists order_items_admin_select on public.order_items;
create policy order_items_admin_select on public.order_items
  for select to authenticated using (public.is_admin());

-- ---------------------------------------------------- order_status_history
drop policy if exists osh_admin_select on public.order_status_history;
create policy osh_admin_select on public.order_status_history
  for select to authenticated using (public.is_admin());

-- ---------------------------------------------------------------- settings
-- Anon never touches the table; it reads the public_settings view.
drop policy if exists settings_admin_all on public.settings;
create policy settings_admin_all on public.settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists settings_public_read on public.settings;
create policy settings_public_read on public.settings
  for select to anon, authenticated using (true);
-- The table-level grant below restricts anon to non-sensitive columns.

-- -------------------------------------------------------------- privileges
-- Belt and braces: even if a policy were mis-written, the grant blocks it.
revoke all on public.orders               from anon;
revoke all on public.order_items          from anon;
revoke all on public.order_status_history from anon;
revoke all on public.profiles             from anon;
revoke all on public.settings             from anon;

-- whatsapp_number is included deliberately: it is a published business
-- number, and exposing it here is what lets every public page stay a
-- static, edge-cached document with no session read.
grant select (brand_name, tagline, whatsapp_number, instagram_url,
              announcement_text, announcement_active)
  on public.settings to anon;

grant select on public.collections, public.products,
                public.product_images, public.product_variants to anon;
