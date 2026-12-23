import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AdminHeader } from '@/components/admin/admin-header'
import { ProductForm } from '@/components/admin/product-form'
import { requireAdmin } from '@/lib/auth/require-admin'
import { getProductById } from '@/lib/data/products'
import { getAllCollections } from '@/lib/data/collections'

export const dynamic = 'force-dynamic'

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const [session, { id }] = await Promise.all([requireAdmin(), params])

  const [product, collections] = await Promise.all([
    getProductById(id),
    getAllCollections(),
  ])

  if (!product) notFound()

  return (
    <>
      <AdminHeader email={session.email} title={product.name} kicker="Products — Edit" />
      <div className="p-5 lg:px-10 lg:py-8">
        <div className="flex items-center justify-between gap-4">
          <Link href="/admin/products" className="type-label link-rule">← All products</Link>
          {product.status === 'published' && (
            <Link
              href={`/products/${product.slug}`}
              target="_blank"
              className="type-label link-rule text-[color:var(--color-ink-faint)]"
            >
              View on site ↗
            </Link>
          )}
        </div>

        <div className="mt-6">
          <ProductForm product={product} collections={collections} />
        </div>
      </div>
    </>
  )
}
