import type { Metadata } from 'next'
import Link from 'next/link'
import { Hero } from '@/components/public/home/hero'
import { SectionHeader } from '@/components/public/home/section-header'
import { EditorialSplit } from '@/components/public/home/editorial-split'
import { InstagramStrip } from '@/components/public/home/instagram-strip'
import { ProductGrid } from '@/components/public/product/product-grid'
import { CollectionCard } from '@/components/public/collection/collection-card'
import { Reveal } from '@/components/motion/reveal'
import { getFeaturedProducts, getNewArrivals } from '@/lib/data/products'
import { getLiveCollections } from '@/lib/data/collections'
import { getPublicSettings } from '@/lib/data/settings'
import { organizationJsonLd } from '@/lib/seo/json-ld'

export const metadata: Metadata = {
  description: 'Ready-to-wear released in limited drops. Order directly, confirmed on WhatsApp.',
  alternates: { canonical: '/' },
}

export default async function HomePage() {
  const [settings, featured, newArrivals, collections] = await Promise.all([
    getPublicSettings(),
    getFeaturedProducts(4),
    getNewArrivals(8),
    getLiveCollections(),
  ])

  const liveCollections = collections.filter((c) => c.status === 'live').slice(0, 2)
  const leadCollection = collections[0]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd(settings.brandName)) }}
      />

      <Hero
        brandName={settings.brandName}
        headline={['Cut once,', 'worn always']}
        description={
          settings.tagline ??
          'Limited runs of ready-to-wear, made in small quantities and released as drops. When a piece is gone, it is gone.'
        }
        posterSrc="/media/hero/hero-poster.svg"
        mobilePosterSrc="/media/hero/hero-poster-mobile.svg"
        videoSrc="/media/hero/hero.mp4"
      />

      {/* ---------------------------------------------------- new arrivals */}
      <section className="shell section-y">
        <div className="rail">
          <span className="rail-index">01 — Latest</span>
          <SectionHeader
            eyebrow="Just landed"
            title="New arrivals"
            href="/collections"
            hrefLabel="View everything"
          />
          <ProductGrid
            products={newArrivals}
            emptyTitle="No pieces available yet."
            emptyDescription="The first drop is being prepared. Follow along on Instagram to know the moment it lands."
          />
        </div>
      </section>

      {/* ------------------------------------------------- editorial break */}
      {leadCollection && (
        <EditorialSplit
          eyebrow={leadCollection.status === 'coming_soon' ? 'Coming soon' : 'Current drop'}
          title={leadCollection.name}
          body={
            leadCollection.description ??
            'A short run, cut in a single production and not repeated. Each piece is photographed exactly as it arrives.'
          }
          imageSrc={leadCollection.cover_image_url || '/media/editorial/editorial-01.jpg'}
          href={leadCollection.status === 'live' ? `/collections/${leadCollection.slug}` : '/collections'}
          hrefLabel={leadCollection.status === 'live' ? 'See the collection' : 'See all collections'}
        />
      )}

      {/* -------------------------------------------------------- featured */}
      {featured.length > 0 && (
        <section className="shell section-y border-t border-[color:var(--color-line)]">
          <div className="rail">
            <span className="rail-index">02 — Selected</span>
            <SectionHeader eyebrow="Chosen by us" title="The edit" />
            <ProductGrid products={featured} />
          </div>
        </section>
      )}

      {/* ----------------------------------------------------- collections */}
      {liveCollections.length > 0 && (
        <section className="shell section-y border-t border-[color:var(--color-line)]">
          <div className="rail">
            <span className="rail-index">03 — Archive</span>
            <SectionHeader
              eyebrow="Every release"
              title="Collections"
              href="/collections"
              hrefLabel="All collections"
            />
            <div className="grid md:grid-cols-2 gap-8 md:gap-6">
              {liveCollections.map((collection, index) => (
                <Reveal key={collection.id} delay={index * 0.08}>
                  <CollectionCard collection={collection} index={index} />
                </Reveal>
              ))}
            </div>

            <Link href="/collections" className="type-label link-rule mt-10 inline-block sm:hidden">
              All collections
            </Link>
          </div>
        </section>
      )}

      <InstagramStrip
        handle={`@${settings.brandName.toLowerCase().replace(/\s+/g, '')}`}
        url={settings.instagramUrl}
        images={[
          '/media/editorial/reel-01.svg',
          '/media/editorial/reel-02.svg',
          '/media/editorial/reel-03.svg',
          '/media/editorial/reel-04.svg',
        ]}
      />
    </>
  )
}
