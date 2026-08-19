import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Check } from 'lucide-react'
import { WhatsAppButton } from '@/components/public/order/whatsapp-button'
import { getOrderSummary } from '@/lib/data/orders'
import { getPublicSettings, getWhatsAppNumber } from '@/lib/data/settings'
import { buildCustomerToBrandMessage } from '@/lib/whatsapp'
import { formatPrice } from '@/lib/format'
import { noIndex } from '@/lib/seo/metadata'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Order received', ...noIndex }

/**
 * The UUID in this URL is not a handle on anyone's personal data.
 * get_order_summary() returns the order number, the pieces and the total —
 * no name, no phone, no address. The customer's own name is not even
 * rendered here, because the page could be shared as a screenshot.
 */
export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ orderId: string }>
}) {
  const { orderId } = await params

  const [summary, settings, whatsappNumber] = await Promise.all([
    getOrderSummary(orderId),
    getPublicSettings(),
    getWhatsAppNumber(),
  ])

  if (!summary) notFound()

  const item = summary.items[0]

  const message = item
    ? buildCustomerToBrandMessage({
        brandName: settings.brandName,
        orderNumber: summary.order_number,
        customerName: '',
        productName: item.product_name,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
        totalCents: summary.total_cents,
        currency: summary.currency,
      })
    : `${settings.brandName} — order ${summary.order_number}`

  return (
    <div className="shell section-y">
      <div className="max-w-xl mx-auto text-center">
        <span className="inline-grid place-items-center h-12 w-12 border border-[color:var(--color-ink)] rounded-full">
          <Check size={18} strokeWidth={1.5} aria-hidden />
        </span>

        <p className="type-label mt-8 text-[color:var(--color-ink-faint)]">Order received</p>
        <h1 className="type-display-m mt-5">{summary.order_number}</h1>

        <p className="mt-6 text-[color:var(--color-ink-muted)]">
          We have your order. Send us the confirmation on WhatsApp and
          we&apos;ll reply with delivery timing and the final cost.
        </p>

        {/* Order recap */}
        <div className="mt-12 border-t border-b border-[color:var(--color-line)] divide-y divide-[color:var(--color-line)] text-left">
          {summary.items.map((line, index) => (
            <div key={index} className="py-5 flex justify-between gap-6">
              <div>
                <p className="type-caption">{line.product_name}</p>
                <p className="type-label mt-2 text-[color:var(--color-ink-faint)]">
                  {line.color} · {line.size} · ×{line.quantity}
                </p>
              </div>
              <p className="type-caption tabular-nums shrink-0">
                {formatPrice(line.unit_price_cents * line.quantity, summary.currency)}
              </p>
            </div>
          ))}

          <div className="py-5 flex justify-between items-baseline">
            <p className="type-label">Total</p>
            <p className="type-body-l tabular-nums">
              {formatPrice(summary.total_cents, summary.currency)}
            </p>
          </div>
        </div>

        <div className="mt-10 space-y-3">
          <WhatsAppButton brandNumber={whatsappNumber} message={message} />
          <Link href="/collections" className="btn-outline type-label w-full py-5">
            Continue browsing
          </Link>
        </div>

        <p className="type-caption mt-10 text-[color:var(--color-ink-faint)]">
          Save your order number. This page expires after 30 days.
        </p>
      </div>
    </div>
  )
}
