'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import { imageUrlOrPlaceholder } from '@/lib/storage/image-path'
import { cn } from '@/lib/cn'
import { ProductLightbox } from './product-lightbox'
import type { ProductImageRow } from '@/types'

/**
 * Desktop: a stacked column, scrolled naturally — how a lookbook reads.
 * Mobile: a snap-scrolling swipe track with a dot index.
 * Any frame opens the full-screen lightbox, index shared across both layouts.
 */
export function ProductGallery({ images, productName }: { images: ProductImageRow[]; productName: string }) {
  const [active, setActive] = useState(0)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  const list = images.length ? images : ([{ id: 'placeholder', storage_path: '', alt_text: null }] as unknown as ProductImageRow[])
  const zoomable = images.length > 0

  function onScroll() {
    const track = trackRef.current
    if (!track) return
    const index = Math.round(track.scrollLeft / track.clientWidth)
    setActive(Math.max(0, Math.min(index, list.length - 1)))
  }

  return (
    <>
      {/* Mobile */}
      <div className="md:hidden -mx-5">
        <div
          ref={trackRef}
          onScroll={onScroll}
          className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
        >
          {list.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => zoomable && setLightboxIndex(index)}
              aria-label={zoomable ? `Expand image ${index + 1}` : undefined}
              disabled={!zoomable}
              className={cn(
                'group frame relative block w-screen shrink-0 snap-center aspect-[4/5] text-left',
                zoomable && 'cursor-zoom-in',
              )}
            >
              <Image
                src={imageUrlOrPlaceholder(image.storage_path)}
                alt={image.alt_text ?? `${productName} — view ${index + 1}`}
                fill
                sizes="100vw"
                quality={80}
                priority={index === 0}
                className="frame-zoom object-cover"
              />
            </button>
          ))}
        </div>

        {list.length > 1 && (
          <div className="flex justify-center gap-1.5 mt-4" aria-hidden>
            {list.map((image, index) => (
              <span
                key={image.id}
                className={cn(
                  'h-px w-6 transition-colors duration-300',
                  index === active ? 'bg-[color:var(--color-ink)]' : 'bg-[color:var(--color-line)]',
                )}
              />
            ))}
          </div>
        )}
      </div>

      {/* Desktop */}
      <div className="hidden md:flex md:flex-col md:gap-2">
        {list.map((image, index) => (
          <button
            key={image.id}
            type="button"
            onClick={() => zoomable && setLightboxIndex(index)}
            aria-label={zoomable ? `Expand image ${index + 1}` : undefined}
            disabled={!zoomable}
            className={cn('group frame relative block aspect-[4/5] text-left', zoomable && 'cursor-zoom-in')}
          >
            <Image
              src={imageUrlOrPlaceholder(image.storage_path)}
              alt={image.alt_text ?? `${productName} — view ${index + 1}`}
              fill
              sizes="(max-width: 1280px) 55vw, 45vw"
              quality={85}
              priority={index === 0}
              className="frame-zoom object-cover"
            />
          </button>
        ))}
      </div>

      <ProductLightbox
        images={images}
        index={lightboxIndex}
        productName={productName}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </>
  )
}
