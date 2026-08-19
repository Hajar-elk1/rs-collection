import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ProductGallery } from '@/components/public/product/product-gallery'
import { ProductSelector } from '@/components/public/product/product-selector'
import { ProductGrid } from '@/components/public/product/product-grid'
import { getProductBySlug, getProductsByCollection, getPublishedProductSlugs } from '@/lib/data/products'
import { productMetadata } from '@/lib/seo/metadata'
import { breadcrumbJsonLd, productJsonLd } from '@/lib/seo/json-ld'

export async function generateStaticParams() {
  const slugs = await getPublishedProductSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return { title: 'Not found' }

  return productMetadata({
    name: product.name,
    description: product.description,
    slug: product.slug,
    imagePath: product.images[0]?.storage_path ?? null,
    priceCents: product.price_cents,
    currency: product.currency,
  })
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) notFound()

  const related = product.collection_id
    ? (await getProductsByCollection(product.collection_id))
        .filter((p) => p.id !== product.id)
        .slice(0, 4)
    : []

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd(product)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: 'Home', href: '/' },
              { name: 'Collections', href: '/collections' },
              ...(product.collection
                ? [{ name: product.collection.name, href: `/collections/${product.collection.slug}` }]
                : []),
              { name: product.name, href: `/products/${product.slug}` },
            ]),
          ),
        }}
      />

      <div className="shell pt-8 pb-24 md:pb-32">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="type-label text-[color:var(--color-ink-faint)] mb-8">
          <Link href="/collections" className="link-rule">Collections</Link>
          {product.collection && (
            <>
              <span className="mx-2" aria-hidden>/</span>
              <Link href={`/collections/${product.collection.slug}`} className="link-rule">
                {product.collection.name}
              </Link>
            </>
          )}
        </nav>

        <div className="grid md:grid-cols-12 gap-10 md:gap-14">
          <div className="md:col-span-7">
            <ProductGallery images={product.images} productName={product.name} />
          </div>

          {/* Sticks while the gallery scrolls past it. */}
          <div className="md:col-span-5">
            <div className="md:sticky md:top-28">
              <h1 className="type-display-m">{product.name}</h1>

              {product.collection && (
                <Link
                  href={`/collections/${product.collection.slug}`}
                  className="type-label link-rule mt-4 inline-block text-[color:var(--color-ink-faint)]"
                >
                  {product.collection.name}
                </Link>
              )}

              {product.description && (
                <p className="mt-7 text-[color:var(--color-ink-muted)] whitespace-pre-line max-w-[46ch]">
                  {product.description}
                </p>
              )}

              <div className="mt-10">
                <ProductSelector product={product} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="shell pb-24 border-t border-[color:var(--color-line)] pt-16">
          <p className="type-label text-[color:var(--color-ink-faint)] mb-8">
            More from {product.collection?.name}
          </p>
          <ProductGrid products={related} />
        </section>
      )}
    </>
  )
}
