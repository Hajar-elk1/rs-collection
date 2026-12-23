import 'server-only'
import { createClient } from '@/lib/supabase/server'
import type { DashboardStats, ProductWithMedia } from '@/types'

const EMPTY: DashboardStats = {
  total_products: 0, published_products: 0, orders_today: 0,
  pending_orders: 0, confirmed_orders: 0, preparing_orders: 0,
  shipped_orders: 0, delivered_orders: 0, cancelled_orders: 0,
  low_stock_products: 0, total_order_value: 0, total_collections: 0,
}

/** Twelve aggregates, one round trip. */
export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('admin_dashboard_stats')
  if (error || !data) return EMPTY
  return { ...EMPTY, ...(data as Partial<DashboardStats>) }
}

export async function getRecentProducts(limit = 5): Promise<ProductWithMedia[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('products')
    .select('*, images:product_images(*), variants:product_variants(*), collection:collections(id, name, slug)')
    .order('created_at', { ascending: false })
    .limit(limit)
    .returns<ProductWithMedia[]>()
  return data ?? []
}

export async function getLowStockVariants(limit = 8) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('product_variants')
    .select('id, size, color, stock, product:products(id, name, slug, low_stock_threshold)')
    .eq('is_active', true)
    .lte('stock', 3)
    .order('stock', { ascending: true })
    .limit(limit)
  return data ?? []
}

export interface DayPoint {
  /** YYYY-MM-DD in Morocco time */
  date: string
  orders: number
  value_cents: number
}

const TZ = 'Africa/Casablanca'
const dayKey = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d)

/**
 * Orders per day over the last `days` days, cancelled excluded, with empty
 * days filled in so the chart never skips a date.
 */
export async function getOrdersSeries(days = 14): Promise<DayPoint[]> {
  const supabase = await createClient()
  const since = new Date(Date.now() - days * 86_400_000)
  const { data } = await supabase
    .from('orders')
    .select('created_at, total_cents, status')
    .gte('created_at', since.toISOString())
    .neq('status', 'cancelled')
    .returns<{ created_at: string; total_cents: number; status: string }[]>()

  const byDay = new Map<string, DayPoint>()
  for (let i = days - 1; i >= 0; i--) {
    const key = dayKey(new Date(Date.now() - i * 86_400_000))
    byDay.set(key, { date: key, orders: 0, value_cents: 0 })
  }
  for (const row of data ?? []) {
    const point = byDay.get(dayKey(new Date(row.created_at)))
    if (!point) continue
    point.orders += 1
    point.value_cents += row.total_cents
  }
  return [...byDay.values()]
}

export interface LowStockItem {
  id: string
  size: string
  color: string
  stock: number
  productId: string
  productName: string
}

/** Variants running out, flattened for display. */
export async function getLowStockList(limit = 6): Promise<LowStockItem[]> {
  const rows = await getLowStockVariants(limit)
  return rows.flatMap((row) => {
    const raw = (row as { product: unknown }).product
    const product = (Array.isArray(raw) ? raw[0] : raw) as { id: string; name: string } | null
    if (!product) return []
    return [{ id: row.id, size: row.size, color: row.color, stock: row.stock, productId: product.id, productName: product.name }]
  })
}
