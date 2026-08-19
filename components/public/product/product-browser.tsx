'use client'

import { useMemo, useState } from 'react'
import { ProductGrid } from './product-grid'
import { cn } from '@/lib/cn'
import type { ProductWithMedia } from '@/types'

type SortKey = 'newest' | 'price-asc' | 'price-desc'

const SORT_LABELS: Record<SortKey, string> = {
  newest: 'Newest',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
}

/**
 * Sort/filter toolbar over an already-fetched product list. Everything runs
 * client-side against data the server already sent — no refetching, so
 * there's nothing to skeleton while a filter is applied.
 */
export function ProductBrowser({
  products, emptyTitle, emptyDescription,
}: {
  products: ProductWithMedia[]
  emptyTitle?: string
  emptyDescription?: string
}) {
  const [sort, setSort] = useState<SortKey>('newest')
  const [colorFilter, setColorFilter] = useState<string | null>(null)
  const [sizeFilter, setSizeFilter] = useState<string | null>(null)

  const colors = useMemo(() => {
    const map = new Map<string, string | null>()
    for (const p of products) {
      for (const v of p.variants) {
        if (v.is_active && !map.has(v.color)) map.set(v.color, v.color_hex)
      }
    }
    return [...map.entries()].map(([name, hex]) => ({ name, hex }))
  }, [products])

  const sizes = useMemo(() => {
    const set = new Set<string>()
    for (const p of products) for (const v of p.variants) if (v.is_active) set.add(v.size)
    return [...set]
  }, [products])

  const filtered = useMemo(() => {
    let list = products
    if (colorFilter) list = list.filter((p) => p.variants.some((v) => v.is_active && v.color === colorFilter))
    if (sizeFilter) list = list.filter((p) => p.variants.some((v) => v.is_active && v.size === sizeFilter))

    const sorted = [...list]
    if (sort === 'price-asc') sorted.sort((a, b) => a.price_cents - b.price_cents)
    else if (sort === 'price-desc') sorted.sort((a, b) => b.price_cents - a.price_cents)
    else sorted.sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at))
    return sorted
  }, [products, colorFilter, sizeFilter, sort])

  const hasFilters = Boolean(colorFilter || sizeFilter)
  const showToolbar = products.length > 1
  const showColorFilter = colors.length > 1
  const showSizeFilter = sizes.length > 1

  return (
    <div>
      {showToolbar && (
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 mb-10">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {showColorFilter && (
              <div className="flex items-center gap-2.5">
                <span className="type-label text-[color:var(--color-ink-faint)]">Colour</span>
                <div className="flex gap-1.5">
                  {colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      aria-pressed={colorFilter === c.name}
                      aria-label={c.name}
                      title={c.name}
                      onClick={() => setColorFilter(colorFilter === c.name ? null : c.name)}
                      className={cn(
                        'h-5 w-5 border transition-all duration-300',
                        colorFilter === c.name
                          ? 'border-[color:var(--color-ink)] ring-1 ring-[color:var(--color-ink)] ring-offset-2 ring-offset-[color:var(--color-paper)]'
                          : 'border-[color:var(--color-line)] hover:border-[color:var(--color-ink-faint)]',
                      )}
                      style={{ backgroundColor: c.hex ?? 'var(--color-paper-alt)' }}
                    />
                  ))}
                </div>
              </div>
            )}

            {showSizeFilter && (
              <div className="flex items-center gap-2.5">
                <span className="type-label text-[color:var(--color-ink-faint)]">Size</span>
                <div className="flex flex-wrap gap-1.5">
                  {sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={sizeFilter === s}
                      onClick={() => setSizeFilter(sizeFilter === s ? null : s)}
                      className={cn(
                        'type-label px-2.5 py-1.5 border transition-colors duration-300',
                        sizeFilter === s
                          ? 'bg-[color:var(--color-ink)] text-[color:var(--color-paper)] border-[color:var(--color-ink)]'
                          : 'border-[color:var(--color-line)] hover:border-[color:var(--color-ink)]',
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {hasFilters && (
              <button
                type="button"
                onClick={() => { setColorFilter(null); setSizeFilter(null) }}
                className="type-label link-rule text-[color:var(--color-ink-faint)]"
              >
                Clear filters
              </button>
            )}
          </div>

          <label className="flex items-center gap-2.5">
            <span className="type-label text-[color:var(--color-ink-faint)]">Sort</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="field w-auto cursor-pointer type-label"
            >
              {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
                <option key={key} value={key}>{SORT_LABELS[key]}</option>
              ))}
            </select>
          </label>
        </div>
      )}

      <ProductGrid
        products={filtered}
        emptyTitle={hasFilters ? 'No pieces match those filters.' : emptyTitle}
        emptyDescription={hasFilters ? 'Try clearing a filter.' : emptyDescription}
      />
    </div>
  )
}
