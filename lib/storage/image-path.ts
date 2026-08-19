import { site } from '@/lib/site'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''

/**
 * We store storage paths, not URLs, so moving buckets or adding a CDN never
 * requires rewriting every product_images row.
 */
export function publicImageUrl(storagePath: string | null | undefined, bucket = 'products'): string | null {
  if (!storagePath) return null
  if (storagePath.startsWith('http')) return storagePath
  if (!SUPABASE_URL) return null
  return `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${storagePath}`
}

/** Falls back to a neutral placeholder rather than a broken image. */
export function imageUrlOrPlaceholder(storagePath: string | null | undefined): string {
  return publicImageUrl(storagePath) ?? '/media/placeholders/product.svg'
}

export function buildStoragePath(productId: string, fileName: string): string {
  const ext = fileName.split('.').pop()?.toLowerCase() ?? 'jpg'
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  return `${productId}/${unique}.${ext}`
}

export function buildCampaignStoragePath(collectionId: string, fileName: string): string {
  const ext = fileName.split('.').pop()?.toLowerCase() ?? 'jpg'
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  return `${collectionId}/${unique}.${ext}`
}

export function ogImageUrl(storagePath: string | null | undefined): string {
  return publicImageUrl(storagePath) ?? `${site.url}/opengraph-image`
}
