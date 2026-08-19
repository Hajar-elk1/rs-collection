-- =========================================================================
-- 0001  Extensions and enumerated types
-- =========================================================================

create extension if not exists "pgcrypto";   -- gen_random_uuid()
create extension if not exists "citext";     -- case-insensitive slugs
create extension if not exists "pg_trgm";    -- fuzzy order search

do $$ begin
  create type public.collection_status as enum ('draft','coming_soon','live','archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.product_status as enum ('draft','published','hidden','sold_out');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.order_status as enum
    ('pending','confirmed','preparing','shipped','delivered','cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.media_kind as enum ('image','video');
exception when duplicate_object then null; end $$;

-- Human-readable order numbers. Generated in the database so two concurrent
-- orders can never collide.
create sequence if not exists public.order_number_seq start with 1000;
