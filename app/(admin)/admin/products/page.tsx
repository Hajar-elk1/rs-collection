import Link from 'next/link'
import Image from 'next/image'
import { AdminHeader } from '@/components/admin/admin-header'
import { ProductStatusBadge } from '@/components/admin/order-status-badge'
import { Table, Td, Th, Tr, TableEmpty } from '@/components/admin/data-table'
import { requireAdmin } from '@/lib/auth/require-admin'
import { getAllProducts } from '@/lib/data/products'
import { formatPriceShort } from '@/lib/format'
import { imageUrlOrPlaceholder } from '@/lib/storage/image-path'

export const dynamic = 'force-dynamic'

export default async function AdminProductsPage() {
  const [session, products] = await Promise.all([requireAdmin(), getAllProducts()])

  return (
    <>
      <AdminHeader email={session.email} title="Products" />

      <div className="p-5 lg:px-10 lg:py-8 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <p className="type-caption text-[color:var(--color-ink-faint)]">
            {products.length} {products.length === 1 ? 'piece' : 'pieces'}
          </p>
          <Link href="/admin/products/new" className="btn-solid type-label px-6 py-3">
            Add product
          </Link>
        </div>

        <Table>
          <thead>
            <tr>
              <Th className="w-14" />
              <Th>Piece</Th>
              <Th>Collection</Th>
              <Th>Price</Th>
              <Th>Stock</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 && (
              <TableEmpty
                colSpan={6}
                title="No products yet."
                description="Add your first piece and the storefront comes alive."
              />
            )}

            {products.map((product) => {
              const stock = product.variants
                .filter((v) => v.is_active)
                .reduce((sum, v) => sum + v.stock, 0)
              const low = stock <= product.low_stock_threshold

              return (
                <Tr key={product.id}>
                  <Td>
                    <div className="relative h-11 w-9 bg-[color:var(--color-paper-alt)]">
                      <Image
                        src={imageUrlOrPlaceholder(product.images[0]?.storage_path)}
                        alt=""
                        fill
                        sizes="36px"
                        className="object-cover"
                      />
                    </div>
                  </Td>
                  <Td>
                    <Link href={`/admin/products/${product.id}/edit`} className="link-rule">
                      {product.name}
                    </Link>
                    <p className="type-caption text-[color:var(--color-ink-faint)] mt-0.5">
                      {product.variants.length} variants
                    </p>
                  </Td>
                  <Td className="text-[color:var(--color-ink-muted)]">
                    {product.collection?.name ?? '—'}
                  </Td>
                  <Td className="tabular-nums whitespace-nowrap">
                    {formatPriceShort(product.price_cents)}
                  </Td>
                  <Td className="tabular-nums">
                    <span className={low ? 'text-[color:var(--color-accent)]' : ''}>{stock}</span>
                  </Td>
                  <Td><ProductStatusBadge status={product.status} /></Td>
                </Tr>
              )
            })}
          </tbody>
        </Table>
      </div>
    </>
  )
}
