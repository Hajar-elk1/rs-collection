-- =========================================================================
-- 0007  The public write path
--
-- Anon cannot touch the orders table. It can only call these two functions.
-- Both run as their owner (SECURITY DEFINER) with a pinned search_path.
-- =========================================================================

-- ------------------------------------------------------------ create_order
-- payload shape:
-- {
--   "product_id": uuid, "variant_id": uuid, "quantity": int,
--   "customer_name": text, "customer_phone": text, "customer_whatsapp": text,
--   "city": text, "address": text, "note": text|null
-- }
--
-- The client-submitted price is IGNORED. Price is recomputed from the
-- database, which is the difference between a shop and a donation box.
create or replace function public.create_order(payload jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_product   public.products%rowtype;
  v_variant   public.product_variants%rowtype;
  v_qty       integer;
  v_unit      integer;
  v_total     integer;
  v_order_id  uuid;
  v_number    text;
  v_image     text;
  v_name      text;
  v_phone     text;
  v_whatsapp  text;
  v_city      text;
  v_address   text;
  v_note      text;
begin
  ------------------------------------------------------------------ inputs
  v_qty := coalesce((payload ->> 'quantity')::int, 0);
  if v_qty < 1 or v_qty > 20 then
    raise exception 'INVALID_QUANTITY' using errcode = '22023';
  end if;

  v_name     := btrim(payload ->> 'customer_name');
  v_phone    := btrim(payload ->> 'customer_phone');
  v_whatsapp := btrim(payload ->> 'customer_whatsapp');
  v_city     := btrim(payload ->> 'city');
  v_address  := btrim(payload ->> 'address');
  v_note     := nullif(btrim(coalesce(payload ->> 'note','')), '');

  if length(v_name) < 2 or length(v_name) > 120
     or length(v_phone) < 8 or length(v_phone) > 20
     or length(v_whatsapp) < 8 or length(v_whatsapp) > 20
     or length(v_city) < 2 or length(v_city) > 80
     or length(v_address) < 5 or length(v_address) > 400
     or length(coalesce(v_note,'')) > 500 then
    raise exception 'INVALID_CUSTOMER_DATA' using errcode = '22023';
  end if;

  ------------------------------------------------------------ product gate
  select * into v_product
    from public.products
   where id = (payload ->> 'product_id')::uuid
   for share;

  if not found or v_product.status <> 'published' then
    raise exception 'PRODUCT_UNAVAILABLE' using errcode = '22023';
  end if;

  ------------------------------------------------ variant gate + stock lock
  select * into v_variant
    from public.product_variants
   where id = (payload ->> 'variant_id')::uuid
     and product_id = v_product.id
   for update;                                    -- serialise concurrent buyers

  if not found or not v_variant.is_active then
    raise exception 'VARIANT_UNAVAILABLE' using errcode = '22023';
  end if;

  if v_variant.stock < v_qty then
    raise exception 'OUT_OF_STOCK' using errcode = '22023';
  end if;

  -------------------------------------------------------- authoritative price
  v_unit  := v_product.price_cents + v_variant.price_delta_cents;
  v_total := v_unit * v_qty;

  update public.product_variants
     set stock = stock - v_qty
   where id = v_variant.id;                       -- CHECK (stock >= 0) is the net

  ---------------------------------------------------------------- write order
  v_number := public.next_order_number();

  insert into public.orders (
    order_number, customer_name, customer_phone, customer_whatsapp,
    city, address, note, subtotal_cents, total_cents, currency
  ) values (
    v_number, v_name, v_phone, v_whatsapp,
    v_city, v_address, v_note, v_total, v_total, v_product.currency
  )
  returning id into v_order_id;

  select storage_path into v_image
    from public.product_images
   where product_id = v_product.id
   order by is_primary desc, sort_order asc
   limit 1;

  insert into public.order_items (
    order_id, product_id, variant_id, product_name, product_slug,
    size, color, image_path, unit_price_cents, quantity, line_total_cents
  ) values (
    v_order_id, v_product.id, v_variant.id, v_product.name, v_product.slug::text,
    v_variant.size, v_variant.color, v_image, v_unit, v_qty, v_total
  );

  -- Only these two fields ever leave the function.
  return jsonb_build_object('id', v_order_id, 'order_number', v_number);
end $$;

revoke all on function public.create_order(jsonb) from public;
grant execute on function public.create_order(jsonb) to anon, authenticated;

-- ------------------------------------------------------- get_order_summary
-- Powers /order-success/[orderId]. Returns no name, no phone, no address.
-- Even a brute-forced UUID yields nothing personal.
create or replace function public.get_order_summary(p_order_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare result jsonb;
begin
  select jsonb_build_object(
    'order_number', o.order_number,
    'status',       o.status,
    'total_cents',  o.total_cents,
    'currency',     o.currency,
    'created_at',   o.created_at,
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'product_name', i.product_name,
        'product_slug', i.product_slug,
        'size',         i.size,
        'color',        i.color,
        'quantity',     i.quantity,
        'unit_price_cents', i.unit_price_cents,
        'image_path',   i.image_path
      ) order by i.created_at)
      from public.order_items i where i.order_id = o.id
    ), '[]'::jsonb)
  )
  into result
  from public.orders o
  where o.id = p_order_id
    -- A success link is not a permanent lookup endpoint.
    and o.created_at > now() - interval '30 days';

  if result is null then
    raise exception 'ORDER_NOT_FOUND' using errcode = 'P0002';
  end if;
  return result;
end $$;

revoke all on function public.get_order_summary(uuid) from public;
grant execute on function public.get_order_summary(uuid) to anon, authenticated;
