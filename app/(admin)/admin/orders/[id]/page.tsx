import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { AdminHeader } from '@/components/admin/admin-header'
import { OrderStatusBadge } from '@/components/admin/order-status-badge'
import { OrderStatusControl, WhatsAppCustomerButton } from '@/components/admin/order-status-control'
import { requireAdmin } from '@/lib/auth/require-admin'
import { getOrderById } from '@/lib/data/orders'
import { buildBrandToCustomerMessage } from '@/lib/whatsapp'
import { formatDateTime, formatPrice, formatPriceShort } from '@/lib/format'
import { imageUrlOrPlaceholder } from '@/lib/storage/image-path'
import { site } from '@/lib/site'

export const dynamic = 'force-dynamic'

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const [session, { id }] = await Promise.all([requireAdmin(), params])

  const order = await getOrderById(id)
  if (!order) notFound()

  const item = order.items[0]

  const message = buildBrandToCustomerMessage({
    brandName: site.name,
    orderNumber: order.order_number,
    customerName: order.customer_name,
    productName: item?.product_name ?? '',
    size: item?.size ?? '',
    color: item?.color ?? '',
    quantity: item?.quantity ?? 1,
    totalCents: order.total_cents,
    currency: order.currency,
  })

  return (
    <>
      <AdminHeader email={session.email} title={order.order_number} kicker="Orders — Detail" />

      <div className="p-5 lg:px-10 lg:py-8">
        <Link href="/admin/orders" className="type-label link-rule">← All orders</Link>

        <div className="grid lg:grid-cols-3 gap-6 mt-6">
          {/* --------------------------------------------------- main column */}
          <div className="lg:col-span-2 space-y-6">
            <section className="border border-[color:var(--color-line)] p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg tabular-nums">{order.order_number}</h2>
                  <p className="type-caption mt-1.5 text-[color:var(--color-ink-faint)]">
                    Placed {formatDateTime(order.created_at)}
                  </p>
                </div>
                <OrderStatusBadge status={order.status} />
              </div>

              <div className="mt-7 pt-6 border-t border-[color:var(--color-line)]">
                <OrderStatusControl orderId={order.id} current={order.status} />
              </div>
            </section>

            {/* Items */}
            <section className="border border-[color:var(--color-line)] p-5">
              <h2 className="type-label text-[color:var(--color-ink-faint)]">Pieces</h2>

              <ul className="mt-5 divide-y divide-[color:var(--color-line)]">
                {order.items.map((line) => (
                  <li key={line.id} className="py-4 first:pt-0 last:pb-0 flex gap-4">
                    <div className="relative h-20 w-16 shrink-0 bg-[color:var(--color-paper-alt)]">
                      <Image
                        src={imageUrlOrPlaceholder(line.image_path)}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm">{line.product_name}</p>
                      <p className="type-caption mt-1.5 text-[color:var(--color-ink-muted)]">
                        {line.color} · {line.size} · ×{line.quantity}
                      </p>
                      {line.product_id && (
                        <Link
                          href={`/admin/products/${line.product_id}/edit`}
                          className="type-label link-rule mt-2 inline-block text-[color:var(--color-ink-faint)]"
                        >
                          Open product
                        </Link>
                      )}
                    </div>

                    <p className="text-sm tabular-nums shrink-0">
                      {formatPriceShort(line.line_total_cents)}
                    </p>
                  </li>
                ))}
              </ul>

              <div className="mt-5 pt-4 border-t border-[color:var(--color-line)] flex justify-between">
                <span className="type-label">Total</span>
                <span className="tabular-nums">{formatPrice(order.total_cents, order.currency)}</span>
              </div>
            </section>

            {/* Audit trail, written by trigger */}
            {order.history && order.history.length > 0 && (
              <section className="border border-[color:var(--color-line)] p-5">
                <h2 className="type-label text-[color:var(--color-ink-faint)]">History</h2>
                <ol className="mt-5 space-y-3">
                  {[...order.history]
                    .sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at))
                    .map((entry) => (
                      <li key={entry.id} className="flex items-center gap-3 type-caption">
                        <span className="text-[color:var(--color-ink-faint)] tabular-nums w-36 shrink-0">
                          {formatDateTime(entry.created_at)}
                        </span>
                        <span>
                          {entry.from_status ? `${entry.from_status} → ` : 'Created as '}
                          <strong className="font-medium">{entry.to_status}</strong>
                        </span>
                      </li>
                    ))}
                </ol>
              </section>
            )}
          </div>

          {/* ------------------------------------------------------- sidebar */}
          <div className="space-y-6">
            <section className="border border-[color:var(--color-line)] p-5">
              <h2 className="type-label text-[color:var(--color-ink-faint)]">Customer</h2>

              <dl className="mt-5 space-y-4 text-sm">
                <Detail label="Name" value={order.customer_name} />
                <Detail label="Phone" value={order.customer_phone} href={`tel:+${order.customer_phone}`} />
                <Detail label="WhatsApp" value={order.customer_whatsapp} />
                <Detail label="City" value={order.city} />
                <Detail label="Address" value={order.address} multiline />
                {order.note && <Detail label="Note" value={order.note} multiline />}
              </dl>
            </section>

            <section className="border border-[color:var(--color-line)] p-5">
              <h2 className="type-label text-[color:var(--color-ink-faint)]">Confirm the order</h2>
              <div className="mt-5">
                <WhatsAppCustomerButton
                  orderId={order.id}
                  customerWhatsapp={order.customer_whatsapp}
                  message={message}
                  sentAt={order.whatsapp_sent_at}
                />
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  )
}

function Detail({
  label, value, href, multiline,
}: {
  label: string
  value: string
  href?: string
  multiline?: boolean
}) {
  return (
    <div>
      <dt className="type-label text-[color:var(--color-ink-faint)]">{label}</dt>
      <dd className={multiline ? 'mt-1.5 whitespace-pre-line' : 'mt-1.5'}>
        {href ? <a href={href} className="link-rule">{value}</a> : value}
      </dd>
    </div>
  )
}
