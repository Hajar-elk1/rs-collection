import 'server-only'
import { unstable_cache } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createPublicClient } from '@/lib/supabase/public'
import { tags } from '@/lib/cache-tags'
import type { ProductWithMedia } from '@/types'

export { deriveAvailability } from '@/lib/product-availability'

const SELECT_WITH_MEDIA = `
  *,
  images:product_images(*),
  variants:product_variants(*),
  collection:collections(id, name, slug)
`

function sortMedia(p: ProductWithMedia): ProductWithMedia {
  p.images.sort((a, b) =>
    Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order)
  return p
}

export async function getPublishedProducts(limit?: number): Promise<ProductWithMedia[]> {
  const supabase = createPublicClient()
  let query = supabase
    .from('products')
    .select(SELECT_WITH_MEDIA)
    .in('status', ['published', 'sold_out'])
    .order('created_at', { ascending: false })
  if (limit) query = query.limit(limit)

  const { data } = await query.returns<ProductWithMedia[]>()
  return (data ?? []).map(sortMedia)
}

export async function getFeaturedProducts(limit = 4): Promise<ProductWithMedia[]> {
  const supabase = createPublicClient()
  const { data } = await supabase
    .from('products')
    .select(SELECT_WITH_MEDIA)
    .eq('status', 'published')
    .eq('is_featured', true)
    .order('created_at', { ascending: false })
    .limit(limit)
    .returns<ProductWithMedia[]>()
  return (data ?? []).map(sortMedia)
}

export async function getNewArrivals(limit = 8): Promise<ProductWithMedia[]> {
  const supabase = createPublicClient()
  const { data } = await supabase
    .from('products')
    .select(SELECT_WITH_MEDIA)
    .in('status', ['published', 'sold_out'])
    .eq('is_new_arrival', true)
    .order('created_at', { ascending: false })
    .limit(limit)
    .returns<ProductWithMedia[]>()
  return (data ?? []).map(sortMedia)
}

export async function getProductBySlug(slug: string): Promise<ProductWithMedia | null> {
  const supabase = createPublicClient()
  const { data } = await supabase
    .from('products')
    .select(SELECT_WITH_MEDIA)
    .eq('slug', slug)
    .in('status', ['published', 'sold_out'])
    .maybeSingle<ProductWithMedia>()
  return data ? sortMedia(data) : null
}

export async function getProductById(id: string): Promise<ProductWithMedia | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('products')
    .select(SELECT_WITH_MEDIA)
    .eq('id', id)
    .maybeSingle<ProductWithMedia>()
  return data ? sortMedia(data) : null
}

/**
 * Live stock read for the order page. Uses the public client and the page is
 * force-dynamic, so the customer always sees real availability.
 */
export async function getOrderableProduct(id: string): Promise<ProductWithMedia | null> {
  const supabase = createPublicClient()
  const { data } = await supabase
    .from('products')
    .select(SELECT_WITH_MEDIA)
    .eq('id', id)
    .eq('status', 'published')
    .maybeSingle<ProductWithMedia>()
  return data ? sortMedia(data) : null
}

export async function getProductsByCollection(collectionId: string): Promise<ProductWithMedia[]> {
  const supabase = createPublicClient()
  const { data } = await supabase
    .from('products')
    .select(SELECT_WITH_MEDIA)
    .eq('collection_id', collectionId)
    .in('status', ['published', 'sold_out'])
    .order('created_at', { ascending: false })
    .returns<ProductWithMedia[]>()
  return (data ?? []).map(sortMedia)
}

export const getPublishedProductSlugs = unstable_cache(
  async (): Promise<string[]> => {
    // Cookieless client: unstable_cache cannot contain a cookies() call.
    const supabase = createPublicClient()
    const { data } = await supabase
      .from('products')
      .select('slug')
      .in('status', ['published', 'sold_out'])
    return (data ?? []).map((r) => r.slug)
  },
  ['product-slugs'],
  { tags: [tags.products], revalidate: 3600 },
)

/** Admin listing — includes drafts and hidden pieces, under RLS. */
export async function getAllProducts(): Promise<ProductWithMedia[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('products')
    .select(SELECT_WITH_MEDIA)
    .order('created_at', { ascending: false })
    .returns<ProductWithMedia[]>()
  return (data ?? []).map(sortMedia)
}
