'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { formatPrice } from '@/lib/format'
import { ColorSelector, QuantitySelector, SizeSelector } from './selectors'
import type { ProductWithMedia } from '@/types'

/**
 * Owns variant state for the product page. Everything else about the page
 * is a Server Component; this island exists because choosing a size has to
 * be instant.
 *
 * Stock is read from the variant matrix, so a colour that has no stock in
 * the chosen size shows as struck through rather than failing at checkout.
 */
export function ProductSelector({ product }: { product: ProductWithMedia }) {
  const router = useRouter()
  const reduced = useReducedMotion()
  const ctaRef = useRef<HTMLDivElement>(null)
  const [showStickyBar, setShowStickyBar] = useState(false)

  const activeVariants = useMemo(
    () => product.variants.filter((v) => v.is_active),
    [product.variants],
  )

  const colors = useMemo(() => {
    const map = new Map<string, string | null>()
    for (const v of activeVariants) if (!map.has(v.color)) map.set(v.color, v.color_hex)
    const order = product.color_order
    return [...map.entries()]
      .map(([name, hex]) => ({ name, hex }))
      .sort((a, b) => indexOf(order, a.name) - indexOf(order, b.name))
  }, [activeVariants, product.color_order])

  const [color, setColor] = useState<string | null>(colors[0]?.name ?? null)
  const [size, setSize] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)

  const sizes = useMemo(() => {
    const set = new Set(activeVariants.filter((v) => v.color === color).map((v) => v.size))
    return [...set].sort((a, b) => indexOf(product.size_order, a) - indexOf(product.size_order, b))
  }, [activeVariants, color, product.size_order])

  const outOfStockSizes = useMemo(
    () =>
      sizes.filter((s) =>
        activeVariants.filter((v) => v.color === color && v.size === s).every((v) => v.stock <= 0),
      ),
    [sizes, activeVariants, color],
  )

  const variant = useMemo(
    () => activeVariants.find((v) => v.color === color && v.size === size) ?? null,
    [activeVariants, color, size],
  )

  const unitPrice = product.price_cents + (variant?.price_delta_cents ?? 0)
  const maxQuantity = Math.min(20, variant?.stock ?? 20)
  const canOrder = Boolean(variant && variant.stock >= quantity)

  // Mobile only — the desktop column is already sticky, so its inline CTA
  // never scrolls out of view.
  useEffect(() => {
    const el = ctaRef.current
    if (!el) return
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0]
      if (entry) setShowStickyBar(!entry.isIntersecting)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  function handleColorChange(next: string) {
    setColor(next)
    setSize(null)             // the old size may not exist in this colour
    setQuantity(1)
  }

  function handleOrder() {
    if (!variant) return
    const params = new URLSearchParams({
      variant: variant.id,
      qty: String(quantity),
    })
    router.push(`/order/${product.id}?${params.toString()}`)
  }

  return (
    <div className="space-y-9">
      <p className="type-body-l tabular-nums">{formatPrice(unitPrice, product.currency)}</p>

      {colors.length > 0 && (
        <ColorSelector colors={colors} value={color} onChange={handleColorChange} />
      )}

      {sizes.length > 0 && (
        <SizeSelector sizes={sizes} value={size} onChange={setSize} disabledSizes={outOfStockSizes} />
      )}

      <QuantitySelector value={quantity} onChange={setQuantity} max={maxQuantity} />

      {/* Honest stock messaging rather than a fake urgency counter. */}
      <div aria-live="polite" className="type-caption text-[color:var(--color-ink-muted)] min-h-5">
        {!size && sizes.length > 0 && 'Choose a size to continue.'}
        {variant && variant.stock > 0 && variant.stock <= 3 && (
          <span className="text-[color:var(--color-accent)]">
            Only {variant.stock} left in this size.
          </span>
        )}
        {variant && variant.stock === 0 && (
          <span className="text-[color:var(--color-accent)]">
            This size is sold out. Try another size or colour.
          </span>
        )}
      </div>

      <div ref={ctaRef}>
        <button
          type="button"
          onClick={handleOrder}
          disabled={!canOrder}
          className="btn-solid type-label w-full py-5"
        >
          {canOrder ? 'Order now' : size ? 'Sold out' : 'Choose a size'}
        </button>
      </div>

      <p className="type-caption text-[color:var(--color-ink-faint)]">
        No payment online. We confirm every order on WhatsApp before it ships.
      </p>

      {/* Mobile: reappears once the inline CTA above scrolls out of view. */}
      <AnimatePresence>
        {showStickyBar && (
          <m.div
            initial={{ y: reduced ? 0 : '100%', opacity: reduced ? 0 : 1 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: reduced ? 0 : '100%', opacity: reduced ? 0 : 1 }}
            transition={{ duration: reduced ? 0.15 : 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-[color:var(--color-paper)] border-t border-[color:var(--color-line)] px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] flex items-center gap-4"
          >
            <div className="min-w-0 flex-1">
              <p className="type-caption text-[color:var(--color-ink-faint)] truncate">
                {[color, size].filter(Boolean).join(' · ') || product.name}
              </p>
              <p className="type-body-l tabular-nums leading-none mt-1">
                {formatPrice(unitPrice, product.currency)}
              </p>
            </div>
            <button
              type="button"
              onClick={handleOrder}
              disabled={!canOrder}
              className="btn-solid type-label px-6 py-3.5 shrink-0"
            >
              {canOrder ? 'Order now' : size ? 'Sold out' : 'Choose a size'}
            </button>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function indexOf(list: string[], value: string): number {
  const i = list.indexOf(value)
  return i === -1 ? Number.MAX_SAFE_INTEGER : i
}
