import 'server-only'
import { createClient } from '@/lib/supabase/server'
import type { OrderStatus, OrderSummary, OrderWithItems } from '@/types'

export interface OrderQuery {
  search?: string
  status?: OrderStatus | 'all'
  page?: number
  perPage?: number
}

export async function listOrders({
  search, status = 'all', page = 1, perPage = 25,
}: OrderQuery): Promise<{ orders: OrderWithItems[]; count: number }> {
  const supabase = await createClient()

  let query = supabase
    .from('orders')
    .select('*, items:order_items(*)', { count: 'exact' })
    .order('created_at', { ascending: false })

  if (status !== 'all') query = query.eq('status', status)

  if (search?.trim()) {
    const term = `%${search.trim()}%`
    query = query.or(
      `order_number.ilike.${term},customer_name.ilike.${term},customer_phone.ilike.${term},city.ilike.${term}`,
    )
  }

  const from = (page - 1) * perPage
  const { data, count } = await query.range(from, from + perPage - 1).returns<OrderWithItems[]>()

  return { orders: data ?? [], count: count ?? 0 }
}

export async function getOrderById(id: string): Promise<OrderWithItems | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('orders')
    .select('*, items:order_items(*), history:order_status_history(*)')
    .eq('id', id)
    .maybeSingle<OrderWithItems>()
  return data ?? null
}

export async function getRecentOrders(limit = 6): Promise<OrderWithItems[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('orders')
    .select('*, items:order_items(*)')
    .order('created_at', { ascending: false })
    .limit(limit)
    .returns<OrderWithItems[]>()
  return data ?? []
}

/**
 * Success page data. Goes through the SECURITY DEFINER function, which
 * returns no name, no phone and no address — so the UUID in the URL is not
 * a handle on anyone's personal information.
 */
export async function getOrderSummary(orderId: string): Promise<OrderSummary | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('get_order_summary', { p_order_id: orderId })
  if (error || !data) return null
  return data as OrderSummary
}
