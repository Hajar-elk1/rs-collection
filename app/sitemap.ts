import type { MetadataRoute } from 'next'
import { absoluteUrl } from '@/lib/site'
import { getPublishedProductSlugs } from '@/lib/data/products'
import { getPublishedCollectionSlugs } from '@/lib/data/collections'

/**
 * Order and admin routes are deliberately absent — they carry customer data
 * or require authentication, and neither belongs in a sitemap.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [productSlugs, collectionSlugs] = await Promise.all([
    getPublishedProductSlugs(),
    getPublishedCollectionSlugs(),
  ])

  const now = new Date()

  return [
    { url: absoluteUrl('/'), lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: absoluteUrl('/collections'), lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: absoluteUrl('/about'), lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
    { url: absoluteUrl('/contact'), lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
    { url: absoluteUrl('/legal/privacy'), lastModified: now, changeFrequency: 'yearly', priority: 0.2 },

    ...collectionSlugs.map((slug) => ({
      url: absoluteUrl(`/collections/${slug}`),
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),

    ...productSlugs.map((slug) => ({
      url: absoluteUrl(`/products/${slug}`),
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
  ]
}
