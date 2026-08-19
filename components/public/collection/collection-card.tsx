import Image from 'next/image'
import Link from 'next/link'
import { formatDate } from '@/lib/format'
import type { CollectionRow } from '@/types'

export function CollectionCard({
  collection, index, productCount,
}: {
  collection: CollectionRow
  index: number
  productCount?: number
}) {
  const comingSoon = collection.status === 'coming_soon'
  const cover = collection.cover_image_url || '/media/placeholders/collection.svg'

  const body = (
    <>
      <div className="frame aspect-[3/4] md:aspect-[4/5]">
        <Image
          src={cover}
          alt={collection.name}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          quality={80}
          className="frame-zoom object-cover"
        />
        {comingSoon && (
          <span className="absolute bottom-4 left-4 type-label bg-[color:var(--color-paper)] px-3 py-2">
            Coming soon
          </span>
        )}
      </div>

      <div className="mt-5 flex items-start justify-between gap-6">
        <div>
          <p className="type-label text-[color:var(--color-ink-faint)]">
            {String(index + 1).padStart(2, '0')}
          </p>
          <h3 className="type-display-m mt-2">{collection.name}</h3>
          {collection.description && (
            <p className="type-caption mt-3 text-[color:var(--color-ink-muted)] max-w-[42ch]">
              {collection.description}
            </p>
          )}
        </div>

        <div className="text-right shrink-0">
          {collection.release_date && (
            <p className="type-label text-[color:var(--color-ink-faint)]">
              {formatDate(collection.release_date)}
            </p>
          )}
          {typeof productCount === 'number' && !comingSoon && (
            <p className="type-caption mt-2 text-[color:var(--color-ink-faint)]">
              {productCount} {productCount === 1 ? 'piece' : 'pieces'}
            </p>
          )}
        </div>
      </div>
    </>
  )

  if (comingSoon) {
    return <article className="cursor-default">{body}</article>
  }

  return (
    <Link href={`/collections/${collection.slug}`} className="group block">
      {body}
    </Link>
  )
}
