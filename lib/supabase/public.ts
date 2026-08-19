import 'server-only'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

/**
 * Cookieless anon client for public, cacheable reads.
 *
 * Why this exists: `unstable_cache` cannot contain a call to `cookies()`,
 * and the cookie-bound server client reads cookies on construction. Any
 * function wrapped in `unstable_cache` — slug lists for generateStaticParams,
 * public settings — must use this client instead.
 *
 * It is not a privilege escalation: same anon key, same RLS, no session. It
 * simply cannot see anything a logged-out visitor couldn't see, which is
 * exactly right for data we intend to cache and share across all visitors.
 */
export function createPublicClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  )
}
