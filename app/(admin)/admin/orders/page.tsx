import Link from 'next/link'
import { AdminHeader } from '@/components/admin/admin-header'
import { OrderFilters } from '@/components/admin/order-filters'
import { OrderStatusBadge } from '@/components/admin/order-status-badge'
import { Table, Td, Th, Tr, TableEmpty } from '@/components/admin/data-table'
import { requireAdmin } from '@/lib/auth/require-admin'
import { listOrders } from '@/lib/data/orders'
import { formatDateTime, formatPriceShort } from '@/lib/format'
import type { OrderStatus } from '@/types'

export const dynamic = 'force-dynamic'

const PER_PAGE = 25

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>
}) {
  const [session, query] = await Promise.all([requireAdmin(), searchParams])

  const page = Math.max(1, Number.parseInt(query.page ?? '1', 10) || 1)
  const status = (query.status as OrderStatus | undefined) ?? 'all'

  const { orders, count } = await listOrders({
    search: query.q,
    status,
    page,
    perPage: PER_PAGE,
  })

  const totalPages = Math.max(1, Math.ceil(count / PER_PAGE))

  return (
    <>
      <AdminHeader email={session.email} title="Orders" />

      <div className="p-5 lg:px-10 lg:py-8 space-y-6">
        <OrderFilters />

        <p className="type-caption text-[color:var(--color-ink-faint)]">
          {count} {count === 1 ? 'order' : 'orders'}
          {query.q && ` matching “${query.q}”`}
        </p>

        <Table>
          <thead>
            <tr>
              <Th>Order</Th>
              <Th>Customer</Th>
              <Th>Piece</Th>
              <Th>City</Th>
              <Th>Total</Th>
              <Th>Placed</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && (
              <TableEmpty
                colSpan={7}
                title={query.q || status !== 'all' ? 'Nothing matches those filters.' : 'No orders yet.'}
                description={
                  query.q || status !== 'all'
                    ? 'Clear the search or pick a different status.'
                    : 'Orders appear here as soon as customers place them.'
                }
              />
            )}

            {orders.map((order) => (
              <Tr key={order.id}>
                <Td>
                  <Link href={`/admin/orders/${order.id}`} className="link-rule tabular-nums">
                    {order.order_number}
                  </Link>
                </Td>
                <Td className="whitespace-nowrap">{order.customer_name}</Td>
                <Td className="max-w-[14rem] truncate">
                  {order.items[0]?.product_name ?? '—'}
                  {order.items[0] && (
                    <span className="text-[color:var(--color-ink-faint)]">
                      {' '}· {order.items[0].color} · {order.items[0].size} ×{order.items[0].quantity}
                    </span>
                  )}
                </Td>
                <Td>{order.city}</Td>
                <Td className="tabular-nums whitespace-nowrap">
                  {formatPriceShort(order.total_cents)}
                </Td>
                <Td className="type-caption text-[color:var(--color-ink-faint)] whitespace-nowrap">
                  {formatDateTime(order.created_at)}
                </Td>
                <Td><OrderStatusBadge status={order.status} /></Td>
              </Tr>
            ))}
          </tbody>
        </Table>

        {totalPages > 1 && (
          <nav className="flex items-center justify-between" aria-label="Pagination">
            <PageLink
              page={page - 1}
              query={query}
              disabled={page <= 1}
              label="Previous"
            />
            <span className="type-caption text-[color:var(--color-ink-faint)]">
              Page {page} of {totalPages}
            </span>
            <PageLink
              page={page + 1}
              query={query}
              disabled={page >= totalPages}
              label="Next"
            />
          </nav>
        )}
      </div>
    </>
  )
}

function PageLink({
  page, query, disabled, label,
}: {
  page: number
  query: { q?: string; status?: string }
  disabled: boolean
  label: string
}) {
  if (disabled) {
    return <span className="type-label text-[color:var(--color-ink-faint)]">{label}</span>
  }

  const params = new URLSearchParams()
  if (query.q) params.set('q', query.q)
  if (query.status) params.set('status', query.status)
  params.set('page', String(page))

  return (
    <Link href={`/admin/orders?${params.toString()}`} className="type-label link-rule">
      {label}
    </Link>
  )
}
