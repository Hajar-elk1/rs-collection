-- =========================================================================
-- 0003  Indexes
-- =========================================================================

-- Storefront read paths. Partial indexes stay small no matter how many
-- drafts accumulate.
create index if not exists products_status_created_idx
  on public.products (status, created_at desc);
create index if not exists products_collection_published_idx
  on public.products (collection_id) where status = 'published';
create index if not exists products_featured_idx
  on public.products (created_at desc) where status = 'published' and is_featured;
create index if not exists products_new_arrival_idx
  on public.products (created_at desc) where status = 'published' and is_new_arrival;

create index if not exists collections_status_sort_idx
  on public.collections (status, sort_order, release_date desc);

create index if not exists product_images_product_sort_idx
  on public.product_images (product_id, sort_order);

create index if not exists product_variants_product_idx
  on public.product_variants (product_id);
create index if not exists product_variants_in_stock_idx
  on public.product_variants (product_id) where stock > 0 and is_active;

-- Admin read paths.
create index if not exists orders_status_created_idx
  on public.orders (status, created_at desc);
create index if not exists orders_created_idx
  on public.orders (created_at desc);
create index if not exists order_items_order_idx
  on public.order_items (order_id);
create index if not exists order_status_history_order_idx
  on public.order_status_history (order_id, created_at desc);

-- Fuzzy admin search across number, name and phone.
create index if not exists orders_search_trgm_idx on public.orders
  using gin (order_number gin_trgm_ops, customer_name gin_trgm_ops, customer_phone gin_trgm_ops);
