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
