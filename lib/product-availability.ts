import type { Availability, ProductWithMedia } from '@/types'

/**
 * Pure — no DB access. Kept out of lib/data/products.ts (which pulls in
 * 'server-only') so client components like ProductCard can import it
 * without dragging server-only code into the browser bundle.
 *
 * Availability is DERIVED from variants. Never from products.size_order.
 */
export function deriveAvailability(product: ProductWithMedia): Availability {
  const live = product.variants.filter((v) => v.is_active)

  const sizes = [...new Set(live.filter((v) => v.stock > 0).map((v) => v.size))]
  const colorMap = new Map<string, string | null>()
  for (const v of live) {
    if (v.stock > 0 && !colorMap.has(v.color)) colorMap.set(v.color, v.color_hex)
  }

  // products.size_order / color_order control display sequence only.
  const orderIndex = (list: string[], value: string) => {
    const i = list.indexOf(value)
    return i === -1 ? Number.MAX_SAFE_INTEGER : i
  }

  return {
    sizes: sizes.sort((a, b) => orderIndex(product.size_order, a) - orderIndex(product.size_order, b)),
    colors: [...colorMap.entries()]
      .map(([name, hex]) => ({ name, hex }))
      .sort((a, b) => orderIndex(product.color_order, a.name) - orderIndex(product.color_order, b.name)),
    inStock: live.some((v) => v.stock > 0),
    totalStock: live.reduce((sum, v) => sum + v.stock, 0),
  }
}
