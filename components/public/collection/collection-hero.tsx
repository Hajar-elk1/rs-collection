'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useReducedMotion } from 'motion/react'
import { formatDate } from '@/lib/format'
import type { CollectionRow } from '@/types'

export function CollectionHero({ collection }: { collection: CollectionRow }) {
  const cover = collection.cover_image_url
  const video = collection.campaign_video_url
  const reduced = useReducedMotion()

  return (
    <section className="relative">
      <nav aria-label="Breadcrumb" className="shell pt-6 pb-4 md:pt-8 md:pb-5 type-label text-[color:var(--color-ink-faint)]">
        <Link href="/collections" className="link-rule">Collections</Link>
        <span className="mx-2" aria-hidden>/</span>
        <span className="text-[color:var(--color-ink)]">{collection.name}</span>
      </nav>

      {(cover || video) && (
        <div className="frame relative h-[52vh] md:h-[68vh]">
          {cover && (
            <Image
              src={cover}
              alt={collection.name}
              fill
              priority
              quality={85}
              sizes="100vw"
              className="object-cover"
            />
          )}

          {/* Desktop only — same reasoning as the homepage hero: a heavy
              autoplaying film isn't worth it on mobile data, and the cover
              photo underneath already carries the page on its own. */}
          {video && !reduced && (
            <video
              className="absolute inset-0 h-full w-full object-cover hidden md:block"
              autoPlay
              muted
              loop
              playsInline
              preload="none"
              poster={cover ?? undefined}
            >
              <source src={video} type={video.endsWith('.webm') ? 'video/webm' : 'video/mp4'} />
            </video>
          )}
        </div>
      )}

      <div className="shell mt-10 md:mt-14">
        <div className="rail">
          <span className="rail-index">Collection</span>
          <h1 className="type-display-l">{collection.name}</h1>
          {collection.description && (
            <p className="type-body-l mt-6 max-w-[52ch] text-[color:var(--color-ink-muted)]">
              {collection.description}
            </p>
          )}
          {collection.release_date && (
            <p className="type-label mt-8 text-[color:var(--color-ink-faint)]">
              Released {formatDate(collection.release_date)}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
