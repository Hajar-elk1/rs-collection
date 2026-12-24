import type { Metadata } from 'next'
import { HeroEditorial } from '@/components/public/home/hero-editorial'
import { Lookbook, type Look } from '@/components/public/home/lookbook'
import { Statement } from '@/components/public/home/statement'
import { Intro } from '@/components/public/experience/intro'
import { Manifesto } from '@/components/public/home/manifesto'
import { CollectionsStage, type StageItem } from '@/components/public/home/collections-stage'
import { PiecesRow } from '@/components/public/home/pieces-row'
import { HowToOrder } from '@/components/public/home/how-to-order'
import { DetailBand } from '@/components/public/home/detail-band'
import { FilmProvider } from '@/components/public/film-player'
import { Ticker } from '@/components/public/ticker'
import { getNewArrivals } from '@/lib/data/products'
import { getLiveCollections } from '@/lib/data/collections'
import { getPublicSettings } from '@/lib/data/settings'
import { formatDate } from '@/lib/format'
import { organizationJsonLd } from '@/lib/seo/json-ld'

export const metadata: Metadata = {
  description: 'Ready-to-wear released in limited drops. Order directly, confirmed on WhatsApp.',
  alternates: { canonical: '/' },
}

/* ----------------------------------------------------------------- media
   Atmosphere only: stills cut from the campaign film plus the campaign
   photographs in /public/media. Product photography always comes from the
   admin panel, never from here. */
const FILM = '/media/hero/hero-clean.mp4'
const LOOKS: Look[] = [
  { src: '/media/film/frame-01.jpg', caption: 'The room' },
  { src: '/media/looks/coat-ivory.webp', caption: 'The ivory' },
  { src: '/media/collections/drop-01.jpg', caption: 'The pair' },
  { src: '/media/looks/coat-herringbone.webp', caption: 'The herringbone' },
  { src: '/media/looks/coat-wrap-grey.webp', caption: 'The wrap' },
  { src: '/media/editorial/editorial-01.jpg', caption: 'The seam' },
  { src: '/media/looks/coat-navy.webp', caption: 'The navy' },
  { src: '/media/looks/coat-black.webp', caption: 'The black' },
]
const INTRO_FRAMES = [
  '/media/film/frame-01.jpg',
  '/media/film/frame-03.jpg',
  '/media/collections/drop-01.jpg',
  '/media/looks/coat-ivory.webp',
  '/media/looks/coat-navy.webp',
  '/media/editorial/editorial-01.jpg',
]
const SIDE_IMAGES = ['/media/looks/coat-wrap-grey.webp', '/media/looks/coat-herringbone.webp', '/media/film/frame-01.jpg']

const TICKER = ['Drop 01', 'Limited runs', 'Order on WhatsApp', 'No account needed', 'When it is gone, it is gone']

export default async function HomePage() {
  const [settings, newArrivals, collections] = await Promise.all([
    getPublicSettings(),
    getNewArrivals(10),
    getLiveCollections(),
  ])

  // Collections from the admin panel. Until the first one is published the
  // stage shows the upcoming drop, so the page never opens on an empty state.
  const stage: StageItem[] = collections.length
    ? collections.slice(0, 3).map((c, i) => ({
        key: c.id,
        name: c.name,
        meta: c.status === 'coming_soon' ? 'Coming soon' : c.release_date ? formatDate(c.release_date) : 'Live now',
        body:
          c.description ??
          'A short run, cut in a single production and not repeated. Each piece is photographed exactly as it arrives.',
        cover: c.cover_image_url || '/media/collections/drop-01.jpg',
        side: SIDE_IMAGES[i % SIDE_IMAGES.length] ?? '/media/film/frame-02.jpg',
        href: c.status === 'live' ? `/collections/${c.slug}` : undefined,
        cta: c.status === 'live' ? 'Discover the collection' : 'Arriving soon',
      }))
    : [
        {
          key: 'drop-01',
          name: 'Drop 01',
          meta: 'In preparation',
          body: 'The first drop is being prepared: a short run, cut in a single production and not repeated.',
          cover: '/media/collections/drop-01.jpg',
          side: '/media/film/frame-02.jpg',
          cta: 'Follow along to see it first',
        },
      ]

  let n = 0
  const idx = (label: string) => `( 0${++n} ) ${label}`

  return (
    <FilmProvider src={FILM} poster="/media/film/frame-03.jpg">
     <Intro brandName={settings.brandName} frames={INTRO_FRAMES}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd(settings.brandName)) }}
      />

      <HeroEditorial
        brandName={settings.brandName}
        eyebrow="Ready-to-wear — Drop 01"
        headline="Cut once, worn always."
        description={
          settings.tagline ??
          'Limited runs of ready-to-wear, made in small quantities and released as drops. When a piece is gone, it is gone.'
        }
        videoSrc={FILM}
        posterSrc="/media/film/frame-03.jpg"
        stillSrc="/media/collections/drop-01.jpg"
      />

      <Ticker items={TICKER} className="border-[color:var(--color-ink)]" />

      <Statement
        index={idx('The house')}
        text="We make a small number of pieces [0] once. Each drop is cut in a single production [1] photographed exactly as it arrives, and never made again. You order with one message [2] and we answer it ourselves."
        images={['/media/looks/coat-ivory.webp', '/media/editorial/editorial-01.jpg', '/media/collections/drop-01.jpg']}
        aside="No seasons, no restocks, no warehouse. Just the drop, while it lasts."
      />

      <Lookbook index={idx('The lookbook — Drop 01')} looks={LOOKS} />

      <Manifesto
        lines={['Cut once.', 'Worn always.', 'Gone for good.']}
        note="Limited runs, released as drops. When a piece is gone, it is gone."
        noteLabel="The house rule"
        imageSrc="/media/looks/coat-navy.webp"
      />

      <div className="section-y">
        <CollectionsStage index={idx('Collections')} items={stage} />
      </div>

      <PiecesRow index={newArrivals.length ? idx('The pieces') : ''} products={newArrivals} />

      <HowToOrder index={idx('Ordering')} imageSrc="/media/film/frame-02.jpg" />

      <DetailBand
        imageSrc="/media/editorial/editorial-01.jpg"
        label={`( 0${++n} ) The detail`}
        caption="Every piece is photographed exactly as it arrives."
      />
     </Intro>
    </FilmProvider>
  )
}
