/**
 * Hand-authored to match supabase/migrations exactly.
 *
 * Once your project is live you can regenerate this file instead:
 *   npx supabase gen types typescript --project-id <id> --schema public > types/database.ts
 * The shapes below are written to match that output.
 */

export type CollectionStatus = 'draft' | 'coming_soon' | 'live' | 'archived'
export type ProductStatus = 'draft' | 'published' | 'hidden' | 'sold_out'
export type OrderStatus =
  | 'pending' | 'confirmed' | 'preparing' | 'shipped' | 'delivered' | 'cancelled'
export type MediaKind = 'image' | 'video'

export interface ProfileRow {
  id: string
  email: string
  full_name: string | null
  is_admin: boolean
  created_at: string
  updated_at: string
}

export interface CollectionRow {
  id: string
  name: string
  slug: string
  description: string | null
  cover_image_url: string | null
  campaign_video_url: string | null
  release_date: string | null
  status: CollectionStatus
  sort_order: number
  created_at: string
  updated_at: string
}

export interface ProductRow {
  id: string
  collection_id: string | null
  name: string
  slug: string
  description: string | null
  price_cents: number
  compare_at_cents: number | null
  currency: string
  video_url: string | null
  size_order: string[]
  color_order: string[]
  status: ProductStatus
  is_featured: boolean
  is_new_arrival: boolean
  low_stock_threshold: number
  created_at: string
  updated_at: string
}

export interface ProductImageRow {
  id: string
  product_id: string
  storage_path: string
  alt_text: string | null
  kind: MediaKind
  sort_order: number
  is_primary: boolean
  width: number | null
  height: number | null
  created_at: string
}

export interface ProductVariantRow {
  id: string
  product_id: string
  size: string
  color: string
  color_hex: string | null
  sku: string | null
  stock: number
  price_delta_cents: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface OrderRow {
  id: string
  order_number: string
  status: OrderStatus
  customer_name: string
  customer_phone: string
  customer_whatsapp: string
  city: string
  address: string
  note: string | null
  subtotal_cents: number
  total_cents: number
  currency: string
  whatsapp_sent_at: string | null
  source: string
  created_at: string
  updated_at: string
}

export interface OrderItemRow {
  id: string
  order_id: string
  product_id: string | null
  variant_id: string | null
  product_name: string
  product_slug: string
  size: string
  color: string
  image_path: string | null
  unit_price_cents: number
  quantity: number
  line_total_cents: number
  created_at: string
}

export interface OrderStatusHistoryRow {
  id: string
  order_id: string
  from_status: OrderStatus | null
  to_status: OrderStatus
  changed_by: string | null
  note: string | null
  created_at: string
}

export interface SettingsRow {
  id: number
  brand_name: string
  tagline: string | null
  whatsapp_number: string | null
  instagram_url: string | null
  contact_email: string | null
  announcement_text: string | null
  announcement_active: boolean
  low_stock_threshold: number
  updated_at: string
}

export const ORDER_STATUSES: readonly OrderStatus[] = [
  'pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled',
] as const

export const PRODUCT_STATUSES: readonly ProductStatus[] = [
  'draft', 'published', 'hidden', 'sold_out',
] as const

export const COLLECTION_STATUSES: readonly CollectionStatus[] = [
  'draft', 'coming_soon', 'live', 'archived',
] as const
