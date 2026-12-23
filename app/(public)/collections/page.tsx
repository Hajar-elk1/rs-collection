import type { Metadata } from 'next'
import { CollectionCard } from '@/components/public/collection/collection-card'
import { ProductBrowser } from '@/components/public/product/product-browser'
import { SectionHeader } from '@/components/public/home/section-header'
import { Reveal } from '@/components/motion/reveal'
import { FitWordmark } from '@/components/public/fit-wordmark'
import { DropTeaser } from '@/components/public/collection/drop-teaser'
import { getLiveCollections } from '@/lib/data/collections'
import { getNewArrivals, getPublishedProducts } from '@/lib/data/products'
import { getPublicSettings } from '@/lib/data/settings'
import { absoluteUrl } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Collections',
  description: 'Every drop, past and current.',
  alternates: { canonical: absoluteUrl('/collections') },
}

export default async function CollectionsPage({
  searchParams,
}: {
  // Next.js 16: searchParams is a Promise and must be awaited.
  searchParams: Promise<{ filter?: string }>
}) {
  const { filter } = await searchParams
  const showNewOnly = filter === 'new'

  const [collections, products, settings] = await Promise.all([
    getLiveCollections(),
    showNewOnly ? getNewArrivals(40) : getPublishedProducts(),
    getPublicSettings(),
  ])

  return (
    <div className="shell pb-24 lg:pb-40">
      <div className="pt-2 md:pt-3">
        <FitWordmark text={showNewOnly ? 'New arrivals' : 'Collections'} as="h1" animate />
        <div className="mt-4 flex items-baseline justify-between border-t border-[color:var(--color-ink)] pt-4">
          <p className="type-label">{showNewOnly ? '( Latest pieces )' : '( Every release )'}</p>
          <p className="type-aside text-lg text-[color:var(--color-ink-muted)]">
            {showNewOnly ? 'The newest pieces, first.' : 'Every drop, past and current.'}
          </p>
        </div>
      </div>
      <div className="rail mt-16 md:mt-24">
        <span className="rail-index">{showNewOnly ? 'New' : 'Index'}</span>

        {showNewOnly && (
          <SectionHeader eyebrow="Latest pieces" title="New this season" href="/collections" hrefLabel="View all pieces" />
        )}

        {!showNewOnly && collections.length > 0 && (
          <div className="grid md:grid-cols-2 gap-10 md:gap-6 mb-24">
            {collections.map((collection, index) => (
              <Reveal key={collection.id} delay={index * 0.06}>
                <CollectionCard collection={collection} index={index} />
              </Reveal>
            ))}
          </div>
        )}

        {!showNewOnly && collections.length === 0 && (
          <div className="mb-24">
            <DropTeaser instagramUrl={settings.instagramUrl} />
          </div>
        )}

        {(showNewOnly || products.length > 0 || collections.length > 0) && (
        <div className="pt-16 border-t border-[color:var(--color-line)]">
          <p className="type-label text-[color:var(--color-ink-faint)] mb-8">
            {showNewOnly ? 'New this season' : 'All pieces'}
          </p>
          <ProductBrowser
            products={products}
            emptyTitle="No pieces available yet."
            emptyDescription="Nothing is live right now. Follow on Instagram for the next drop."
          />
        </div>
        )}
      </div>
    </div>
  )
}
