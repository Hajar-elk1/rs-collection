import { Suspense } from 'react'
import Link from 'next/link'
import { AdminHeader } from '@/components/admin/admin-header'
import { DashboardCard } from '@/components/admin/dashboard-card'
import { OrderStatusBadge, ProductStatusBadge } from '@/components/admin/order-status-badge'
import { Table, Td, Th, Tr, TableEmpty } from '@/components/admin/data-table'
import { Skeleton } from '@/components/ui/states'
import { requireAdmin } from '@/lib/auth/require-admin'
import { getDashboardStats, getRecentProducts } from '@/lib/data/stats'
import { getRecentOrders } from '@/lib/data/orders'
import { formatPriceShort, formatRelative } from '@/lib/format'

export const dynamic = 'force-dynamic'

export default async function AdminDashboardPage() {
  const session = await requireAdmin()
  const stats = await getDashboardStats()

  return (
    <>
      <AdminHeader email={session.email} title="Overview" />

      <div className="p-5 lg:p-8 space-y-10">
        {/* Counters paint immediately — one RPC round trip, not twelve. */}
        <section>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <DashboardCard
              label="Orders today"
              value={stats.orders_today}
              href="/admin/orders"
            />
            <DashboardCard
              label="Pending"
              value={stats.pending_orders}
              hint="Waiting on you"
              href="/admin/orders?status=pending"
              emphasis={stats.pending_orders > 0}
            />
            <DashboardCard
              label="Order value"
              value={formatPriceShort(stats.total_order_value)}
              hint="Excludes cancelled"
            />
            <DashboardCard
              label="Low stock"
              value={stats.low_stock_products}
              hint="Pieces at or below threshold"
              href="/admin/products"
              emphasis={stats.low_stock_products > 0}
            />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
            <DashboardCard label="Confirmed" value={stats.confirmed_orders} href="/admin/orders?status=confirmed" />
            <DashboardCard label="Preparing" value={stats.preparing_orders} href="/admin/orders?status=preparing" />
            <DashboardCard label="Shipped" value={stats.shipped_orders} href="/admin/orders?status=shipped" />
            <DashboardCard label="Delivered" value={stats.delivered_orders} href="/admin/orders?status=delivered" />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
            <DashboardCard label="Products" value={stats.total_products} href="/admin/products" />
            <DashboardCard label="Published" value={stats.published_products} href="/admin/products" />
            <DashboardCard label="Collections" value={stats.total_collections} href="/admin/collections" />
            <DashboardCard label="Cancelled" value={stats.cancelled_orders} href="/admin/orders?status=cancelled" />
          </div>
        </section>

        {/* Tables stream in below so the counters aren't held hostage. */}
        <Suspense fallback={<Skeleton className="h-64" />}>
          <RecentOrders />
        </Suspense>

        <Suspense fallback={<Skeleton className="h-64" />}>
          <RecentProducts />
        </Suspense>
      </div>
    </>
  )
}

async function RecentOrders() {
  const orders = await getRecentOrders(6)

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="type-label text-[color:var(--color-ink-faint)]">Recent orders</h2>
        <Link href="/admin/orders" className="type-label link-rule">All orders</Link>
      </div>

      <Table>
        <thead>
          <tr>
            <Th>Order</Th>
            <Th>Customer</Th>
            <Th>Piece</Th>
            <Th>City</Th>
            <Th>Placed</Th>
            <Th>Status</Th>
          </tr>
        </thead>
        <tbody>
          {orders.length === 0 && (
            <TableEmpty
              colSpan={6}
              title="No orders yet."
              description="They appear here the moment someone places one."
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
              <Td className="max-w-[16rem] truncate">
                {order.items[0]?.product_name ?? '—'}
                {order.items.length > 1 && (
                  <span className="text-[color:var(--color-ink-faint)]"> +{order.items.length - 1}</span>
                )}
              </Td>
              <Td>{order.city}</Td>
              <Td className="type-caption text-[color:var(--color-ink-faint)] whitespace-nowrap">
                {formatRelative(order.created_at)}
              </Td>
              <Td><OrderStatusBadge status={order.status} /></Td>
            </Tr>
          ))}
        </tbody>
      </Table>
    </section>
  )
}

async function RecentProducts() {
  const products = await getRecentProducts(5)

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="type-label text-[color:var(--color-ink-faint)]">Recent products</h2>
        <Link href="/admin/products" className="type-label link-rule">All products</Link>
      </div>

      <Table>
        <thead>
          <tr>
            <Th>Piece</Th>
            <Th>Price</Th>
            <Th>Stock</Th>
            <Th>Status</Th>
          </tr>
        </thead>
        <tbody>
          {products.length === 0 && (
            <TableEmpty
              colSpan={4}
              title="No products yet."
              description="Add your first piece to get the site live."
            />
          )}
          {products.map((product) => {
            const stock = product.variants
              .filter((v) => v.is_active)
              .reduce((sum, v) => sum + v.stock, 0)

            return (
              <Tr key={product.id}>
                <Td>
                  <Link href={`/admin/products/${product.id}/edit`} className="link-rule">
                    {product.name}
                  </Link>
                </Td>
                <Td className="tabular-nums">{formatPriceShort(product.price_cents)}</Td>
                <Td className="tabular-nums">
                  <span className={stock <= product.low_stock_threshold ? 'text-[color:var(--color-accent)]' : ''}>
                    {stock}
                  </span>
                </Td>
                <Td><ProductStatusBadge status={product.status} /></Td>
              </Tr>
            )
          })}
        </tbody>
      </Table>
    </section>
  )
}
