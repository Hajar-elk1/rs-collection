-- =========================================================================
-- 0002  Tables
-- =========================================================================

-- ---------------------------------------------------------------- profiles
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text not null,
  full_name   text,
  is_admin    boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
comment on column public.profiles.is_admin is
  'Defaults to false. A new signup can do nothing until promoted via SQL Editor.';

-- ------------------------------------------------------------- collections
create table if not exists public.collections (
  id                  uuid primary key default gen_random_uuid(),
  name                text not null check (length(trim(name)) between 1 and 120),
  slug                citext not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description         text,
  cover_image_url     text,
  campaign_video_url  text,
  release_date        timestamptz,
  status              public.collection_status not null default 'draft',
  sort_order          integer not null default 0,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- ---------------------------------------------------------------- products
create table if not exists public.products (
  id                   uuid primary key default gen_random_uuid(),
  collection_id        uuid references public.collections(id) on delete set null,
  name                 text not null check (length(trim(name)) between 1 and 160),
  slug                 citext not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description          text,
  price_cents          integer not null check (price_cents >= 0),
  compare_at_cents     integer check (compare_at_cents is null or compare_at_cents > price_cents),
  currency             char(3) not null default 'MAD',
  video_url            text,
  size_order           text[] not null default '{}',
  color_order          text[] not null default '{}',
  status               public.product_status not null default 'draft',
  is_featured          boolean not null default false,
  is_new_arrival       boolean not null default false,
  low_stock_threshold  integer not null default 3 check (low_stock_threshold >= 0),
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);
comment on column public.products.size_order is
  'Display ordering only. product_variants is the source of truth for availability.';

-- ---------------------------------------------------------- product_images
create table if not exists public.product_images (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references public.products(id) on delete cascade,
  storage_path  text not null,
  alt_text      text,
  kind          public.media_kind not null default 'image',
  sort_order    integer not null default 0,
  is_primary    boolean not null default false,
  width         integer,
  height        integer,
  created_at    timestamptz not null default now()
);
-- Exactly one primary image per product, enforced by the database.
create unique index if not exists product_images_one_primary
  on public.product_images (product_id) where is_primary;

-- -------------------------------------------------------- product_variants
create table if not exists public.product_variants (
  id                 uuid primary key default gen_random_uuid(),
  product_id         uuid not null references public.products(id) on delete cascade,
  size               text not null check (length(trim(size)) between 1 and 24),
  color              text not null check (length(trim(color)) between 1 and 40),
  color_hex          text check (color_hex is null or color_hex ~* '^#[0-9a-f]{6}$'),
  sku                text unique,
  stock              integer not null default 0 check (stock >= 0),
  price_delta_cents  integer not null default 0,
  is_active          boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  unique (product_id, size, color)
);
comment on constraint product_variants_stock_check on public.product_variants is
  'Makes overselling structurally impossible under concurrency.';

-- ------------------------------------------------------------------ orders
create table if not exists public.orders (
  id                 uuid primary key default gen_random_uuid(),
  order_number       text not null unique,
  status             public.order_status not null default 'pending',
  customer_name      text not null check (length(trim(customer_name)) between 2 and 120),
  customer_phone     text not null,
  customer_whatsapp  text not null,
  city               text not null,
  address            text not null,
  note               text,
  subtotal_cents     integer not null check (subtotal_cents >= 0),
  total_cents        integer not null check (total_cents >= 0),
  currency           char(3) not null default 'MAD',
  whatsapp_sent_at   timestamptz,
  source             text not null default 'web',
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

-- ------------------------------------------------------------- order_items
create table if not exists public.order_items (
  id                uuid primary key default gen_random_uuid(),
  order_id          uuid not null references public.orders(id) on delete cascade,
  product_id        uuid references public.products(id) on delete set null,
  variant_id        uuid references public.product_variants(id) on delete set null,
  -- Snapshots. An order is a financial record; it must not change when a
  -- product is repriced, renamed or deleted.
  product_name      text not null,
  product_slug      text not null,
  size              text not null,
  color             text not null,
  image_path        text,
  unit_price_cents  integer not null check (unit_price_cents >= 0),
  quantity          integer not null check (quantity between 1 and 20),
  line_total_cents  integer not null check (line_total_cents >= 0),
  created_at        timestamptz not null default now()
);

-- ---------------------------------------------------- order_status_history
create table if not exists public.order_status_history (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  from_status public.order_status,
  to_status   public.order_status not null,
  changed_by  uuid references public.profiles(id) on delete set null,
  note        text,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------- settings
create table if not exists public.settings (
  id                   smallint primary key default 1 check (id = 1),
  brand_name           text not null default 'MAISON',
  tagline              text,
  whatsapp_number      text,
  instagram_url        text,
  contact_email        text,
  announcement_text    text,
  announcement_active  boolean not null default false,
  low_stock_threshold  integer not null default 3,
  updated_at           timestamptz not null default now()
);
insert into public.settings (id) values (1) on conflict (id) do nothing;

-- Public-safe projection of settings. Anon reads this, never the table.
create or replace view public.public_settings
with (security_invoker = true) as
select brand_name, tagline, whatsapp_number, instagram_url,
       announcement_text, announcement_active
from public.settings where id = 1;
