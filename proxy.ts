import type { NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/proxy'

/**
 * Next.js 16 renamed middleware.ts to proxy.ts and the exported function
 * from `middleware` to `proxy`. Using the old names silently does nothing.
 */
export async function proxy(request: NextRequest) {
  return updateSession(request)
}

export const config = {
  /**
   * Scoped to /admin only.
   *
   * This is a deliberate performance decision, not an oversight: the public
   * storefront has no auth of any kind, so keeping the proxy off those
   * routes lets every public page stay statically cached at the edge.
   */
  matcher: ['/admin/:path*'],
}
