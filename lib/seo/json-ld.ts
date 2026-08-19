import { site, absoluteUrl } from '@/lib/site'
import { publicImageUrl } from '@/lib/storage/image-path'
import { deriveAvailability } from '@/lib/data/products'
import type { ProductWithMedia } from '@/types'

export function organizationJsonLd(brandName: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: brandName,
    url: site.url,
    logo: absoluteUrl('/brand/logo.svg'),
    sameAs: site.instagram ? [site.instagram] : [],
  }
}

/**
 * Product structured data. priceCurrency and availability are the two fields
 * WhatsApp and Instagram link previews actually surface, so they are derived
 * from live variant stock rather than hardcoded to InStock.
 */
export function productJsonLd(product: ProductWithMedia) {
  const availability = deriveAvailability(product)
  const images = product.images
    .map((image) => publicImageUrl(image.storage_path))
    .filter((url): url is string => Boolean(url))

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description ?? undefined,
    image: images.length ? images : undefined,
    sku: product.id,
    brand: { '@type': 'Brand', name: site.name },
    offers: {
      '@type': 'Offer',
      url: absoluteUrl(`/products/${product.slug}`),
      priceCurrency: product.currency,
      price: (product.price_cents / 100).toFixed(2),
      availability: availability.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  }
}

export function breadcrumbJsonLd(trail: { name: string; href: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.href),
    })),
  }
}
