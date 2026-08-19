import { revalidateTag } from 'next/cache'
import { NextResponse, type NextRequest } from 'next/server'

/**
 * Optional. Lets an external tool (or a Supabase database webhook) refresh
 * the storefront cache without a redeploy.
 *
 * Guarded by a shared secret in a header, not a query string — query strings
 * end up in server logs and browser history.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET

  if (!secret) {
    return NextResponse.json({ error: 'Not configured' }, { status: 501 })
  }

  if (request.headers.get('x-revalidate-secret') !== secret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = (await request.json().catch(() => ({}))) as { tag?: string }
  const tag = body.tag

  if (!tag || !['products', 'collections', 'settings'].includes(tag)) {
    return NextResponse.json(
      { error: 'Provide tag: products, collections or settings' },
      { status: 400 },
    )
  }

  revalidateTag(tag, 'max')
  return NextResponse.json({ revalidated: tag })
}
