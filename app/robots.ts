import type { MetadataRoute } from 'next'
import { absoluteUrl, site } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Order pages carry a customer's session of intent; success pages
        // carry an order UUID. Neither should ever be crawled.
        disallow: ['/admin', '/admin/', '/order/', '/order-success/', '/api/'],
      },
    ],
    sitemap: absoluteUrl('/sitemap.xml'),
    host: site.url,
  }
}
