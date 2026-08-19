# Database setup

Run these once, in order, in **Supabase Dashboard → SQL Editor**.

| # | File | What it does |
|---|------|--------------|
| 1 | `migrations/0001_extensions_and_enums.sql` | extensions, enums, order sequence |
| 2 | `migrations/0002_tables.sql` | all eight tables + settings view |
| 3 | `migrations/0003_indexes.sql` | read-path and search indexes |
| 4 | `migrations/0004_functions_triggers.sql` | `is_admin()`, audit trail, dashboard stats |
| 5 | `migrations/0005_rls_policies.sql` | Row Level Security + grants |
| 6 | `migrations/0006_storage_buckets.sql` | `products` and `campaign` buckets |
| 7 | `migrations/0007_rpc_public.sql` | `create_order()`, `get_order_summary()` |
| 8 | `seed.sql` | **demo data only** — skip for production |

---

## Creating the first administrator

There is no default password anywhere in this repository, and no bootstrap
route. Three steps:

**1. Create the user in Supabase, not in the app.**

Dashboard → Authentication → Users → **Add user** → *Create new user*.
Enter your own email and your own password. Tick *Auto Confirm User*.
Supabase hashes the password; it never touches this codebase.

**2. Nothing to do.**

The `on_auth_user_created` trigger has already created a `profiles` row for
you with `is_admin = false`. At this moment the account can do nothing at all.

**3. Promote yourself.**

Dashboard → SQL Editor, once:

```sql
update public.profiles
   set is_admin = true
 where email = 'you@example.com';
```

Promotion requires SQL Editor access, which requires being logged into your
Supabase project. There is no path to admin through the website.

---

## Turn off public signup

Dashboard → Authentication → Providers → Email → disable **Allow new users to
sign up**.

This is defence in depth rather than the main protection: `is_admin` defaults
to `false`, so a rogue signup would get an account with zero privileges. But
there is no reason for the door to be open at all — customers never log in.

---

## Adding a second administrator later

Use `/admin/settings` once you are signed in. It calls Supabase's admin API
**server-side** with the service-role key, gated by `requireAdmin()`. Never
share your own credentials.

---

## Verifying RLS actually works

Paste this into the SQL Editor. Every query must return zero rows or error.

```sql
set local role anon;
select * from public.orders;                    -- must fail: permission denied
select * from public.profiles;                  -- must fail: permission denied
select * from public.products where status = 'draft';  -- must return 0 rows
reset role;
```

If any of those returns data, stop and re-run `0005_rls_policies.sql`.
