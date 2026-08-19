import 'server-only'
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'

/**
 * Server client for Server Components, Server Actions and Route Handlers.
 *
 * Next.js 16: cookies() is async and must be awaited. The synchronous form
 * no longer works at all.
 *
 * @supabase/ssr: only getAll/setAll are supported. The older
 * get/set/remove cookie shape is deprecated and breaks silently.
 */
export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options)
            }
          } catch {
            // Called from a Server Component, which cannot write cookies.
            // Safe to ignore: proxy.ts refreshes the session on every
            // /admin request.
          }
        },
      },
    },
  )
}
