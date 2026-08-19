import { formatPrice } from '@/lib/format'
import { site } from '@/lib/site'

export interface OrderMessageInput {
  brandName: string
  orderNumber: string
  customerName: string
  productName: string
  size: string
  color: string
  quantity: number
  totalCents: number
  currency?: string
}

/**
 * Customer → Brand.
 * Pre-filled into wa.me/<BRAND_NUMBER>. The customer taps send, which opens
 * the conversation thread on your side. This is the message that actually
 * gets sent today.
 */
export function buildCustomerToBrandMessage(o: OrderMessageInput): string {
  const price = formatPrice(o.totalCents, o.currency ?? site.currency)
  return [
    `${o.brandName} — order ${o.orderNumber}`,
    '',
    `Name: ${o.customerName}`,
    `Piece: ${o.productName}`,
    `Colour: ${o.color}`,
    `Size: ${o.size}`,
    `Quantity: ${o.quantity}`,
    `Total: ${price}`,
    '',
    'I have placed this order on the website and would like to confirm it.',
  ].join('\n')
}

/**
 * Brand → Customer.
 * Pre-filled into wa.me/<CUSTOMER_NUMBER> from the admin dashboard. You tap
 * the row, WhatsApp opens with this text ready, you press send.
 */
export function buildBrandToCustomerMessage(o: OrderMessageInput): string {
  const price = formatPrice(o.totalCents, o.currency ?? site.currency)
  return [
    `Hello ${firstName(o.customerName)}, your order ${o.orderNumber} has been received successfully. We will contact you shortly to confirm your order.`,
    '',
    `${o.productName}`,
    `${o.color} · ${o.size} · ×${o.quantity}`,
    `Total: ${price}`,
    '',
    `— ${o.brandName}`,
  ].join('\n')
}

function firstName(full: string): string {
  return full.trim().split(/\s+/)[0] ?? full
}
