import 'server-only'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

/**
 * SERVICE-ROLE CLIENT. Bypasses Row Level Security completely.
 *
 * The `import 'server-only'` above turns any import of this module from a
 * Client Component into a BUILD ERROR rather than a production leak.
 *
 * Used for exactly one thing: inviting additional administrators.
 * Not for order creation (that is create_order()), not for product CRUD
 * (that is the authenticated admin client under RLS).
 */
export function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!key) {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY is not set. Add it as a server-only ' +
      'environment variable — never with a NEXT_PUBLIC_ prefix.',
    )
  }

  return createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}
