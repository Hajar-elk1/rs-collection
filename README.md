# Fashion brand website

Next.js 16 · TypeScript · Tailwind v4 · Supabase · Motion

A premium storefront where **customers never sign in** and **only the admin can**.
Customers browse, place an order, and the conversation moves to WhatsApp.

Verified: `tsc --noEmit` clean and `next build` succeeds on Next.js 16.2.0.

---

## What's built

**Public** — `/` `/collections` `/collections/[slug]` `/products/[slug]`
`/order/[productId]` `/order-success/[orderId]` `/about` `/contact` `/legal/privacy`

**Admin** — `/admin/login` `/admin` `/admin/orders` `/admin/orders/[id]`
`/admin/products` `/admin/products/new` `/admin/products/[id]/edit`
`/admin/collections` `/admin/collections/new` `/admin/collections/[id]/edit`
`/admin/settings`

There is no customer login route, no signup, no account menu, and no link to
`/admin` anywhere in customer navigation.

---

## Setup

### 1. Install

```bash
npm install
```

Requires **Node 20.9+** and **TypeScript 5.1+** (Next.js 16 minimums).

### 2. Create the Supabase project

[supabase.com](https://supabase.com) → New project. Pick the region closest to
your customers (`eu-west-3` Paris is the nearest to Morocco).

### 3. Run the database migrations

Supabase Dashboard → **SQL Editor**. Paste and run each file in order:

```
supabase/migrations/0001_extensions_and_enums.sql
supabase/migrations/0002_tables.sql
supabase/migrations/0003_indexes.sql
supabase/migrations/0004_functions_triggers.sql
supabase/migrations/0005_rls_policies.sql
supabase/migrations/0006_storage_buckets.sql
supabase/migrations/0007_rpc_public.sql
```

Optionally `supabase/seed.sql` for four demo garments. **Do not run it in
production** — delete those rows before launch.

Storage buckets `products` and `campaign` are created by migration 6. You do
not need to create them by hand.

### 4. Create your admin account

Full instructions with the reasoning are in `supabase/README.md`. Short version:

1. Dashboard → Authentication → Users → **Add user**. Your own email, your own
   password, tick *Auto Confirm User*.
2. Dashboard → Authentication → Providers → Email → turn **off** "Allow new
   users to sign up".
3. Dashboard → SQL Editor:
   ```sql
   update public.profiles set is_admin = true where email = 'you@example.com';
   ```

No password appears anywhere in this repository. `is_admin` defaults to
`false`, so an account that exists but hasn't been promoted can do nothing.

### 5. Environment variables

```bash
cp .env.example .env.local
```

Fill in from Supabase Dashboard → Settings → API:

| Variable | Where to find it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `anon` / publishable key |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Your number, digits only: `212612345678` |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` locally |
| `SUPABASE_SERVICE_ROLE_KEY` | `service_role` key — **server only** |

The service-role key is used for exactly one thing: inviting additional
admins. `lib/supabase/admin.ts` starts with `import 'server-only'`, so
importing it from a Client Component is a build error, not a leak.

### 6. Run it

```bash
npm run dev
```

Storefront at `localhost:3000`, admin at `localhost:3000/admin/login`.

---

## Verify security before launch

Paste into the Supabase SQL Editor. **Every line must fail or return zero rows.**

```sql
set local role anon;
select * from public.orders;              -- must fail: permission denied
select * from public.profiles;            -- must fail: permission denied
select * from public.order_items;         -- must fail: permission denied
select * from public.products where status = 'draft';   -- must return 0 rows
reset role;
```

If any of those returns data, re-run `0005_rls_policies.sql` before you go live.

---

## Deploy to Vercel

1. Push to GitHub. Confirm `.env.local` is **not** in the repo (`.gitignore`
   covers it — check anyway).
2. [vercel.com](https://vercel.com) → New Project → import the repo. Framework
   auto-detects as Next.js.
3. Add every variable from `.env.example` under Settings → Environment
   Variables. For `SUPABASE_SERVICE_ROLE_KEY` and `REVALIDATE_SECRET`,
   **uncheck "Expose to browser"**.
4. Set `NEXT_PUBLIC_SITE_URL` to your real domain (no trailing slash).
5. Deploy.

### Custom domain

Vercel → Settings → Domains → add `yourbrand.ma`. Then at your registrar:

| Type | Name | Value |
|---|---|---|
| A | `@` | `76.76.21.21` |
| CNAME | `www` | `cname.vercel-dns.com` |

Vercel shows the exact records for your domain — use those if they differ.
DNS takes anywhere from minutes to 48 hours. HTTPS is automatic.

After the domain is live, update `NEXT_PUBLIC_SITE_URL` and redeploy, or
canonical URLs and Open Graph images will still point at the Vercel subdomain.

---

## How WhatsApp actually works here

Worth being precise, because it shapes what you should expect.

Click-to-chat (`wa.me`) **cannot send a message on your behalf** and cannot
message a customer who hasn't messaged you first. Only the official WhatsApp
Business API can do that, and it requires a Meta Business account, a solution
provider, and template approval. Nothing in this codebase pretends otherwise.

So there are two real flows, both working today:

**Customer → you.** After ordering, the success page offers "Confirm on
WhatsApp". It opens WhatsApp with the order summary pre-written; the customer
presses send. That opens the conversation thread on your side, which is the
commercially useful outcome.

**You → customer.** Each order in the admin has "Open WhatsApp". It opens the
chat with `Hello Sarah, your order BR-1024 has been received successfully…`
already written. You press send. About ten seconds per order.

When you get Business API access, change one line in `lib/whatsapp/index.ts`
to point at a new transport. The message builders and every caller stay
untouched — that seam is why `lib/whatsapp/transport.ts` exists.

---

## Replacing the placeholder media

Campaign assets live in `public/media/`. Product photography does **not** — it
is uploaded through the admin panel into Supabase Storage, because it changes
constantly and must be the real garment.

```
public/media/hero/         hero.mp4, hero-poster.jpg, hero-poster-mobile.jpg
public/media/collections/  drop-01.jpg, drop-01.mp4
public/media/editorial/    editorial-01.jpg, about.jpg, reel-01..04.jpg
```

Each folder has a `README.txt` with exact dimensions and the encoding command.
Current files are neutral generated SVGs — no stock photography anywhere.

**One rule that matters commercially:** product photos must be the actual
garment. A generated image of a jacket that differs from what ships is a
refund and a bad review.

---

## Higgsfield prompts

Five prompts for the campaign slots. Replace `[BRAND]` and the garment
descriptions with your own. Shoot your real products separately.

### 1. Hero campaign — `public/media/hero/hero.mp4`

> Cinematic fashion campaign film, single model walking slowly toward camera
> in an empty concrete gallery space, oversized black cotton twill jacket with
> dropped shoulders, natural north-facing window light from camera left, deep
> shadows, muted cool grey palette, shallow depth of field, 35mm anamorphic
> lens, slow dolly-in, model looks past camera not into it, no logos, no text,
> editorial fashion photography, shot on film, subtle grain, 16:9, 12 seconds,
> loopable, no cuts

Poster still: same prompt, ending `single frame, 1920x1080, sharp focus on
the garment texture`.

Mobile poster: same again with `vertical 9:14 composition, model centred,
generous headroom for overlaid text at the bottom third`.

### 2. New collection campaign — `public/media/collections/drop-01.jpg`

> Editorial fashion campaign still, two models standing apart in a bare
> plaster room, one in a bone oversized jacket, one in black relaxed trousers,
> hard directional afternoon sunlight casting long diagonal shadows across the
> wall, warm neutral palette against cool grey concrete, medium format
> photography, 80mm lens, full body composition with negative space above,
> unsmiling, still posture, no logos, no text, 4:5 vertical, 1200x1500

### 3. Product campaign — `public/media/editorial/editorial-01.jpg`

> Close editorial detail shot of heavy cotton twill fabric on a garment
> shoulder seam, raking side light revealing weave texture and stitch detail,
> shallow depth of field falling off to soft grey, muted monochrome palette,
> macro 100mm lens, no model face visible, no logos, no text, tactile and
> material-focused, 4:5 vertical, 1200x1500

### 4. Instagram Reel — `public/media/editorial/reel-01..04.jpg`

> Vertical fashion reel, model turning once in place in a narrow corridor of
> daylight, oversized outerwear with visible movement in the fabric, handheld
> camera with slight natural sway, high contrast light and shadow, cool grey
> and bone palette, 9:16 vertical, 6 seconds, seamless loop, no text overlay,
> no logos, editorial not commercial, film grain

### 5. Editorial fashion scene — `public/media/editorial/about.jpg`

> Wide editorial fashion scene, three figures at different depths in an empty
> industrial space with tall windows, layered ready-to-wear in bone, black and
> olive, soft overcast light diffused through dusty glass, cool desaturated
> palette with one warm accent, 50mm lens, cinematic wide composition with
> deliberate asymmetry, no eye contact, no logos, no text, 16:9, 1600x900

**Consistency tips.** Reuse one lighting description and one palette
description across every prompt — that, more than anything, is what makes a
set of images read as one campaign. Keep `no logos, no text` in every prompt;
overlaid type is added by the site, and generated text is always wrong.

---

## Architecture notes

**Why the storefront is fully static.** No customer auth means no session read
on public pages, which means every public page prerenders and serves from
Vercel's edge. `proxy.ts` is scoped to `/admin/*` only. Public data reads go
through `lib/supabase/public.ts`, a cookieless anon client — same key, same
RLS, no session. Confirmed in the build output: `/`, `/about`, `/contact` are
static; product and collection pages are SSG.

**Three independent layers of admin protection.**
`proxy.ts` redirects anonymous requests — a convenience, and Next.js
middleware has had bypass vulnerabilities, so nothing depends on it.
`requireAdmin()` validates the JWT signature with `getClaims()` and reads
`is_admin` from the database; it runs in the admin layout **and again inside
every admin Server Action**, because Server Actions are directly-invokable
HTTP endpoints. Row Level Security is the layer that holds if the other two
fail.

**Orders are written through a `SECURITY DEFINER` function.** Anon has zero
table privileges on `orders` — no select, no insert, nothing. `create_order()`
validates input, locks the variant row, **recomputes the price from the
database** (the client never submits a price), decrements stock, and returns
only `{ id, order_number }`. `CHECK (stock >= 0)` makes overselling
structurally impossible under concurrency rather than merely unlikely.

**The order UUID in the success URL is not a handle on personal data.**
`get_order_summary()` returns the order number, pieces and total — no name, no
phone, no address — and stops working after 30 days.

**Money is integer centimes.** `199.90 MAD` is `19990`. Converted to a decimal
exactly once, in `lib/format.ts`. Floats in an order total become customer
disputes.

**Orders snapshot what was bought.** `order_items` stores the product name,
slug, size, colour, image and unit price at the time of purchase. Reprice a
jacket next month and last month's order still shows what the customer agreed
to pay. Delete the product entirely and order history stays intact.

**Variants are the single source of truth for stock.** `products.size_order`
and `color_order` control display sequence only and carry no stock meaning, so
a product can never advertise a size that has no variant behind it.

---

## Things worth knowing

**Zod 4 and Next 16 are current here.** `revalidateTag(tag, profile)` takes two
arguments in Next 16 — the one-argument form silently does nothing.
`middleware.ts` is `proxy.ts` and the export is `proxy`, not `middleware`.
Every dynamic API (`cookies()`, `params`, `searchParams`) is awaited; the
synchronous form was removed, not deprecated.

**Lucide v1 removed brand icons** for trademark reasons. The Instagram links
use a neutral `AtSign` glyph beside the word "Instagram", which is nominative
use and safe. Don't redraw the logo.

**Rate limiting is in-memory.** `lib/rate-limit.ts` is per-instance and resets
on cold start. It stops casual abuse and double-submits, which is what a brand
at this scale faces. If order spam ever becomes real, swap those two functions
for Upstash Redis — nothing else changes.

**`app/api/revalidate/route.ts` is optional.** Leave `REVALIDATE_SECRET` unset
and it returns 501. Admin mutations already call `revalidateTag` directly.
