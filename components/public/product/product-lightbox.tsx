'use client'

import Image from 'next/image'
import { useEffect, useRef } from 'react'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { imageUrlOrPlaceholder } from '@/lib/storage/image-path'
import type { ProductImageRow } from '@/types'

/**
 * Full-screen viewer for the gallery. Index is owned by the caller so the
 * thumbnail track and the lightbox always agree on which image is active.
 */
export function ProductLightbox({
  images, index, productName, onClose, onNavigate,
}: {
  images: ProductImageRow[]
  index: number | null
  productName: string
  onClose: () => void
  onNavigate: (index: number) => void
}) {
  const reduced = useReducedMotion()
  const open = index !== null
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    document.body.style.overflow = 'hidden'

    function onKey(e: KeyboardEvent) {
      if (index === null) return
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onNavigate((index + 1) % images.length)
      if (e.key === 'ArrowLeft') onNavigate((index - 1 + images.length) % images.length)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, index, images.length, onClose, onNavigate])

  const image = index !== null ? images[index] : null

  return (
    <AnimatePresence>
      {open && image && index !== null && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.01 : 0.25 }}
          className="fixed inset-0 z-[90] bg-[color:var(--color-ink)]/95 flex items-center justify-center"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={`${productName} — image ${index + 1} of ${images.length}`}
        >
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-5 right-5 md:top-8 md:right-8 text-[color:var(--color-paper)] p-2 hover:opacity-60 transition-opacity"
          >
            <X size={22} strokeWidth={1.25} />
          </button>

          {images.length > 1 && (
            <p className="absolute top-6 left-5 md:top-8 md:left-8 type-label text-[color:var(--color-paper)]/70 tabular-nums">
              {index + 1} / {images.length}
            </p>
          )}

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onNavigate((index - 1 + images.length) % images.length) }}
                aria-label="Previous image"
                className="absolute left-1 md:left-6 top-1/2 -translate-y-1/2 text-[color:var(--color-paper)] p-3 hover:opacity-60 transition-opacity"
              >
                <ChevronLeft size={26} strokeWidth={1.25} />
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onNavigate((index + 1) % images.length) }}
                aria-label="Next image"
                className="absolute right-1 md:right-6 top-1/2 -translate-y-1/2 text-[color:var(--color-paper)] p-3 hover:opacity-60 transition-opacity"
              >
                <ChevronRight size={26} strokeWidth={1.25} />
              </button>
            </>
          )}

          <m.div
            key={image.id}
            initial={{ opacity: 0, scale: reduced ? 1 : 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.01 : 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-[92vw] h-[78svh] md:w-[72vw] md:h-[84svh]"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={imageUrlOrPlaceholder(image.storage_path)}
              alt={image.alt_text ?? `${productName} — view ${index + 1}`}
              fill
              sizes="90vw"
              quality={90}
              className="object-contain"
            />
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  )
}
