import type { Metadata } from 'next'
import { absoluteUrl } from '@/lib/site'
import { publicImageUrl } from '@/lib/storage/image-path'

/**
 * Products need to look right when a link is pasted into a WhatsApp chat or
 * an Instagram story, which is how most of this traffic will be shared.
 * WhatsApp reads og:image and needs an absolute URL.
 */
export function productMetadata(input: {
  name: string
  description: string | null
  slug: string
  imagePath: string | null
  priceCents: number
  currency: string
}): Metadata {
  const image = publicImageUrl(input.imagePath)
  const url = absoluteUrl(`/products/${input.slug}`)
  const description =
    input.description?.slice(0, 160) ??
    `${input.name} — available now, ordered directly and confirmed on WhatsApp.`

  return {
    title: input.name,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      title: input.name,
      description,
      url,
      images: image ? [{ url: image, width: 1200, height: 1500, alt: input.name }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: input.name,
      description,
      images: image ? [image] : undefined,
    },
  }
}

export function collectionMetadata(input: {
  name: string
  description: string | null
  slug: string
  coverImageUrl: string | null
}): Metadata {
  const url = absoluteUrl(`/collections/${input.slug}`)
  const description = input.description?.slice(0, 160) ?? `${input.name} — the full collection.`

  return {
    title: input.name,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      title: input.name,
      description,
      url,
      images: input.coverImageUrl ? [{ url: input.coverImageUrl, alt: input.name }] : undefined,
    },
  }
}

/** Applied to the order and success pages. */
export const noIndex: Metadata = {
  robots: { index: false, follow: false, nocache: true },
}
