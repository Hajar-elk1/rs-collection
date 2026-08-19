import Image from 'next/image'
import Link from 'next/link'
import { formatPrice } from '@/lib/format'
import { imageUrlOrPlaceholder } from '@/lib/storage/image-path'
import { deriveAvailability } from '@/lib/product-availability'
import type { ProductWithMedia } from '@/types'

/**
 * No border, no shadow, no radius. The photograph is the card.
 * Hover crossfades to the second image when one exists.
 */
export function ProductCard({
  product, priority = false,
}: {
  product: ProductWithMedia
  priority?: boolean
}) {
  const availability = deriveAvailability(product)
  const soldOut = !availability.inStock || product.status === 'sold_out'

  const primary = product.images[0]
  const secondary = product.images[1]

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="frame aspect-[4/5]">
        <Image
          src={imageUrlOrPlaceholder(primary?.storage_path)}
          alt={primary?.alt_text ?? product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          quality={75}
          priority={priority}
          className="frame-zoom object-cover group-hover:opacity-0 duration-500"
        />

        {secondary && (
          <Image
            src={imageUrlOrPlaceholder(secondary.storage_path)}
            alt=""
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            quality={75}
            className="object-cover opacity-0 group-hover:opacity-100 duration-500"
          />
        )}

        {product.is_new_arrival && !soldOut && (
          <span className="absolute top-3 left-3 type-label bg-[color:var(--color-paper)] px-2.5 py-1.5">
            New
          </span>
        )}

        {soldOut && (
          <span className="absolute inset-0 grid place-items-center bg-[color:var(--color-paper)]/70">
            <span className="type-label text-[color:var(--color-accent)]">Sold out</span>
          </span>
        )}
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-4">
        <div className="min-w-0">
          <h3 className="type-caption truncate">{product.name}</h3>
          {product.collection && (
            <p className="type-label mt-1.5 text-[color:var(--color-ink-faint)] truncate">
              {product.collection.name}
            </p>
          )}
        </div>
        <p className="type-caption shrink-0 tabular-nums">
          {formatPrice(product.price_cents, product.currency)}
        </p>
      </div>
    </Link>
  )
}
