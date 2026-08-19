import type {
  CollectionRow, OrderItemRow, OrderRow, OrderStatus, OrderStatusHistoryRow,
  ProductImageRow, ProductRow, ProductVariantRow,
} from './database'

/** A product as the storefront needs it: media and variants attached. */
export interface ProductWithMedia extends ProductRow {
  images: ProductImageRow[]
  variants: ProductVariantRow[]
  collection: Pick<CollectionRow, 'id' | 'name' | 'slug'> | null
}

/** Derived availability. product_variants is the source of truth. */
export interface Availability {
  sizes: string[]
  colors: { name: string; hex: string | null }[]
  inStock: boolean
  totalStock: number
}

export interface OrderWithItems extends OrderRow {
  items: OrderItemRow[]
  history?: OrderStatusHistoryRow[]
}

/** Non-personal projection returned by get_order_summary(). */
export interface OrderSummary {
  order_number: string
  status: OrderStatus
  total_cents: number
  currency: string
  created_at: string
  items: {
    product_name: string
    product_slug: string
    size: string
    color: string
    quantity: number
    unit_price_cents: number
    image_path: string | null
  }[]
}

export interface DashboardStats {
  total_products: number
  published_products: number
  orders_today: number
  pending_orders: number
  confirmed_orders: number
  preparing_orders: number
  shipped_orders: number
  delivered_orders: number
  cancelled_orders: number
  low_stock_products: number
  total_order_value: number
  total_collections: number
}

/** Discriminated result type used by every Server Action. */
export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> }
