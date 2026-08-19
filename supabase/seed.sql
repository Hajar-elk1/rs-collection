-- =========================================================================
--  DEMO DATA — DO NOT RUN IN PRODUCTION
--
--  Four placeholder garments so the site has something to render while you
--  build. No real photography, no copyrighted brand assets. Delete every
--  row from the admin panel before you launch, or run the teardown at the
--  bottom of this file.
-- =========================================================================

insert into public.collections (name, slug, description, status, sort_order, release_date)
values
  ('Essentials', 'essentials',
   'The permanent collection. Pieces built to be worn until they wear out.',
   'live', 1, now() - interval '90 days'),
  ('Drop 01', 'drop-01',
   'The first release. Limited run, cut once.',
   'live', 2, now() - interval '20 days'),
  ('After Dark', 'after-dark',
   'Evening pieces in heavier weights.',
   'coming_soon', 3, now() + interval '30 days')
on conflict (slug) do nothing;

with c as (select id, slug from public.collections)
insert into public.products
  (collection_id, name, slug, description, price_cents, size_order, color_order,
   status, is_featured, is_new_arrival)
values
  ((select id from c where slug = 'drop-01'),
   'Oversized Jacket', 'oversized-jacket',
   'Dropped shoulder, boxy through the body, cut from a heavy cotton twill. Runs large by design — take your usual size for the intended fit.',
   189000, '{S,M,L,XL}', '{Black,Bone}', 'published', true, true),

  ((select id from c where slug = 'essentials'),
   'Essential Tee', 'essential-tee',
   'Mid-weight jersey, boxy sleeve, reinforced neckline. The one you replace every year and shouldn''t have to.',
   34000, '{S,M,L,XL}', '{Black,White,Bone}', 'published', false, true),

  ((select id from c where slug = 'essentials'),
   'Signature Hoodie', 'signature-hoodie',
   'Brushed loopback fleece with a double-layer hood and set-in sleeves. Heavier than it looks.',
   79000, '{S,M,L,XL}', '{Black,Grey}', 'published', true, false),

  ((select id from c where slug = 'drop-01'),
   'Relaxed Trousers', 'relaxed-trousers',
   'Wide through the thigh, tapered at the ankle, elasticated back waist. Cut for movement.',
   96000, '{S,M,L,XL}', '{Black,Olive}', 'published', false, false)
on conflict (slug) do nothing;

-- Variant matrix: every size × colour, with varied stock so the low-stock
-- indicator and the sold-out state both have something to show.
insert into public.product_variants (product_id, size, color, color_hex, stock)
select p.id, s.size, c.color, c.hex,
       case when s.size = 'XL' then 2
            when s.size = 'S'  then 5
            else 11 end
from public.products p
cross join (values ('S'),('M'),('L'),('XL')) as s(size)
cross join (values
  ('Black','#111111'),('Bone','#E8E2D6'),('White','#FFFFFF'),
  ('Grey','#8A8A88'),('Olive','#5A5A40')
) as c(color, hex)
where c.color = any (p.color_order)
on conflict (product_id, size, color) do nothing;

-- One deliberately sold-out variant so the UI state is visible.
update public.product_variants v
   set stock = 0
  from public.products p
 where p.id = v.product_id
   and p.slug = 'oversized-jacket'
   and v.size = 'XL' and v.color = 'Bone';

-- -------------------------------------------------------------- teardown
-- delete from public.order_status_history;
-- delete from public.order_items;
-- delete from public.orders;
-- delete from public.product_variants;
-- delete from public.product_images;
-- delete from public.products;
-- delete from public.collections;
