import Image from 'next/image'
import Link from 'next/link'
import { formatPrice } from '@/lib/format'
import { site } from '@/lib/site'
import { imageUrlOrPlaceholder } from '@/lib/storage/image-path'
import { deriveAvailability } from '@/lib/product-availability'
import { Reveal } from '@/components/motion/reveal'
import type { ProductWithMedia } from '@/types'

/**
 * The pieces as a catalogue strip: a reference code, the drop, the price,
 * and a stock note in italic when it is genuinely running low.
 * Only rendered when there are published products.
 */
export function PiecesRow({ index, products }: { index: string; products: ProductWithMedia[] }) {
  if (products.length === 0) return null

  return (
    <section className="section-y bg-[color:var(--color-paper-alt)]">
      <div className="shell">
        <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="type-label">{index}</p>
            <h2 className="type-aside mt-5 text-5xl md:text-7xl">Pieces, not seasons.</h2>
          </div>
          <Link href="/collections" className="type-aside link-rule text-xl">
            Shop all pieces
          </Link>
        </Reveal>
      </div>

      <div className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 md:gap-5 md:px-10 xl:px-16">
        {products.map((p, i) => {
          const a = deriveAvailability(p)
          const soldOut = !a.inStock || p.status === 'sold_out'
          const img = p.images[0]
          const hover = p.images[1]
          return (
            <Link key={p.id} href={`/products/${p.slug}`} data-cursor="View" className="group w-[62vw] shrink-0 snap-start sm:w-[38vw] md:w-[21vw]">
              <div className="frame relative aspect-[4/5]">
                <Image
                  src={imageUrlOrPlaceholder(img?.storage_path)}
                  alt={img?.alt_text ?? p.name}
                  fill
                  sizes="(max-width: 768px) 62vw, 21vw"
                  className="frame-zoom object-cover duration-500 group-hover:opacity-0"
                />
                {hover && (
                  <Image
                    src={imageUrlOrPlaceholder(hover.storage_path)}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 62vw, 21vw"
                    className="object-cover opacity-0 duration-500 group-hover:opacity-100"
                  />
                )}
                {soldOut && (
                  <span className="absolute inset-0 grid place-items-center bg-[color:var(--color-paper)]/70">
                    <span className="type-label text-[color:var(--color-accent)]">Sold out</span>
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-[color:var(--color-ink)]/15 pt-3">
                <p className="type-label truncate">
                  {site.mark}-{String(i + 1).padStart(2, '0')}
                  {p.collection && <span className="ml-2 text-[color:var(--color-ink-faint)]">{p.collection.name}</span>}
                </p>
                <p className="type-caption shrink-0 tabular-nums">{formatPrice(p.price_cents, p.currency)}</p>
              </div>
              <h3 className="mt-2 type-body-l leading-snug">{p.name}</h3>
              <p className="type-aside mt-1 text-[color:var(--color-ink-muted)]">
                {soldOut ? 'Gone for good' : a.totalStock > 0 && a.totalStock <= 5 ? `Only ${a.totalStock} left` : 'Limited run'}
              </p>
            </Link>
          )
        })}
      </div>
      <p className="shell type-caption mt-8 text-[color:var(--color-ink-muted)]">Every piece is made in a small run and not repeated.</p>
    </section>
  )
}
