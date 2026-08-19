import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

/**
 * Session refresh + redirect for /admin.
 *
 * This is a convenience layer, NOT an authorization layer. Next.js renamed
 * middleware to "proxy" in v16 precisely because it sits at the network
 * boundary. Real authorization happens in two places that cannot be
 * bypassed by a crafted header:
 *
 *   1. requireAdmin() in the admin layout and in every Server Action
 *   2. Row Level Security in Postgres
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value)
          }
          response = NextResponse.next({ request })
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options)
          }
        },
      },
    },
  )

  // getClaims() validates the JWT signature rather than trusting a decoded
  // payload. Do not swap this for getSession() — that reads storage without
  // re-validating and must not drive authorization decisions.
  const { data } = await supabase.auth.getClaims()
  const isSignedIn = Boolean(data?.claims?.sub)

  const { pathname } = request.nextUrl
  const isLoginPage = pathname === '/admin/login'

  if (!isSignedIn && !isLoginPage) {
    const url = request.nextUrl.clone()
    url.pathname = '/admin/login'
    url.search = ''                 // never carry a return path with data in it
    return NextResponse.redirect(url)
  }

  if (isSignedIn && isLoginPage) {
    const url = request.nextUrl.clone()
    url.pathname = '/admin'
    url.search = ''
    return NextResponse.redirect(url)
  }

  return response
}
