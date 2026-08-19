-- =========================================================================
-- 0004  Functions and triggers
-- =========================================================================

-- ------------------------------------------------------------ updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['profiles','collections','products','product_variants','orders','settings']
  loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format(
      'create trigger set_updated_at before update on public.%I
       for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- --------------------------------------------------- profile on new user
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, is_admin)
  values (
    new.id,
    new.email,
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    false                                  -- never auto-grant admin
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- is_admin
-- SECURITY DEFINER so it can read profiles without re-entering RLS.
-- Doing this any other way causes infinite policy recursion.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select p.is_admin from public.profiles p where p.id = auth.uid()),
    false
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- ------------------------------------------------------ order number gen
create or replace function public.next_order_number()
returns text language sql volatile as $$
  select 'BR-' || nextval('public.order_number_seq')::text;
$$;

-- --------------------------------------------------- status history audit
create or replace function public.log_order_status_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.order_status_history (order_id, from_status, to_status, changed_by)
    values (new.id, null, new.status, auth.uid());
  elsif new.status is distinct from old.status then
    insert into public.order_status_history (order_id, from_status, to_status, changed_by)
    values (new.id, old.status, new.status, auth.uid());
  end if;
  return new;
end $$;

drop trigger if exists log_order_status_insert on public.orders;
create trigger log_order_status_insert
  after insert on public.orders
  for each row execute function public.log_order_status_change();

drop trigger if exists log_order_status_update on public.orders;
create trigger log_order_status_update
  after update of status on public.orders
  for each row execute function public.log_order_status_change();

-- ------------------------------------------- restock on cancelled orders
create or replace function public.restock_cancelled_order()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'cancelled' and old.status <> 'cancelled' then
    update public.product_variants v
       set stock = v.stock + i.quantity
      from public.order_items i
     where i.order_id = new.id and i.variant_id = v.id;
  end if;
  return new;
end $$;

drop trigger if exists restock_on_cancel on public.orders;
create trigger restock_on_cancel
  after update of status on public.orders
  for each row execute function public.restock_cancelled_order();

-- ------------------------------------------------------ dashboard stats
-- One round trip instead of nine.
create or replace function public.admin_dashboard_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare result jsonb;
begin
  if not public.is_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'total_products',     (select count(*) from products),
    'published_products', (select count(*) from products where status = 'published'),
    'orders_today',       (select count(*) from orders
                            where created_at >= date_trunc('day', now())),
    'pending_orders',     (select count(*) from orders where status = 'pending'),
    'confirmed_orders',   (select count(*) from orders where status = 'confirmed'),
    'preparing_orders',   (select count(*) from orders where status = 'preparing'),
    'shipped_orders',     (select count(*) from orders where status = 'shipped'),
    'delivered_orders',   (select count(*) from orders where status = 'delivered'),
    'cancelled_orders',   (select count(*) from orders where status = 'cancelled'),
    'low_stock_products', (select count(distinct v.product_id)
                             from product_variants v
                             join products p on p.id = v.product_id
                            where v.is_active
                              and v.stock <= p.low_stock_threshold),
    'total_order_value',  (select coalesce(sum(total_cents), 0)::bigint from orders
                            where status <> 'cancelled'),
    'total_collections',  (select count(*) from collections)
  ) into result;

  return result;
end $$;

revoke all on function public.admin_dashboard_stats() from public;
grant execute on function public.admin_dashboard_stats() to authenticated;
