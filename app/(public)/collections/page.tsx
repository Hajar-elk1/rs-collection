import type { Metadata } from 'next'
import { CollectionCard } from '@/components/public/collection/collection-card'
import { ProductBrowser } from '@/components/public/product/product-browser'
import { SectionHeader } from '@/components/public/home/section-header'
import { Reveal } from '@/components/motion/reveal'
import { EmptyState } from '@/components/ui/states'
import { getLiveCollections } from '@/lib/data/collections'
import { getNewArrivals, getPublishedProducts } from '@/lib/data/products'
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

  const [collections, products] = await Promise.all([
    getLiveCollections(),
    showNewOnly ? getNewArrivals(40) : getPublishedProducts(),
  ])

  return (
    <div className="shell section-y">
      <div className="rail">
        <span className="rail-index">{showNewOnly ? 'New' : 'Index'}</span>

        <SectionHeader
          eyebrow={showNewOnly ? 'Latest pieces' : 'Every release'}
          title={showNewOnly ? 'New arrivals' : 'Collections'}
          href={showNewOnly ? '/collections' : undefined}
          hrefLabel={showNewOnly ? 'View all pieces' : undefined}
        />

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
          <EmptyState
            title="No collections yet."
            description="The first drop is being prepared."
            className="mb-16"
          />
        )}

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
      </div>
    </div>
  )
}
