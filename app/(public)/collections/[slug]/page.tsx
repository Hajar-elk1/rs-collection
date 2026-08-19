import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CollectionHero } from '@/components/public/collection/collection-hero'
import { ProductBrowser } from '@/components/public/product/product-browser'
import { getCollectionBySlug, getPublishedCollectionSlugs } from '@/lib/data/collections'
import { getProductsByCollection } from '@/lib/data/products'
import { collectionMetadata } from '@/lib/seo/metadata'
import { breadcrumbJsonLd } from '@/lib/seo/json-ld'

/** Pre-renders every live collection at build time. */
export async function generateStaticParams() {
  const slugs = await getPublishedCollectionSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const collection = await getCollectionBySlug(slug)
  if (!collection) return { title: 'Not found' }

  return collectionMetadata({
    name: collection.name,
    description: collection.description,
    slug: collection.slug,
    coverImageUrl: collection.cover_image_url,
  })
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const collection = await getCollectionBySlug(slug)
  if (!collection) notFound()

  const products =
    collection.status === 'coming_soon' ? [] : await getProductsByCollection(collection.id)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: 'Home', href: '/' },
              { name: 'Collections', href: '/collections' },
              { name: collection.name, href: `/collections/${collection.slug}` },
            ]),
          ),
        }}
      />

      <CollectionHero collection={collection} />

      <div className="shell section-y">
        <ProductBrowser
          products={products}
          emptyTitle={
            collection.status === 'coming_soon'
              ? 'Not released yet.'
              : 'No pieces in this collection yet.'
          }
          emptyDescription={
            collection.status === 'coming_soon'
              ? 'This drop goes live soon. Follow on Instagram to catch it.'
              : undefined
          }
        />
      </div>
    </>
  )
}
