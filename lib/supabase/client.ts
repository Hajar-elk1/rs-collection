'use client'

import { createBrowserClient } from '@supabase/ssr'

/**
 * Browser client. Anon key only — safe because RLS is enforced on every
 * table. Used exclusively by the admin login form and image uploads.
 * The public storefront never instantiates this.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )
}
