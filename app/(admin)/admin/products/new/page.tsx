import Link from 'next/link'
import { AdminHeader } from '@/components/admin/admin-header'
import { ProductForm } from '@/components/admin/product-form'
import { requireAdmin } from '@/lib/auth/require-admin'
import { getAllCollections } from '@/lib/data/collections'

export const dynamic = 'force-dynamic'

export default async function NewProductPage() {
  const [session, collections] = await Promise.all([requireAdmin(), getAllCollections()])

  return (
    <>
      <AdminHeader email={session.email} title="New product" kicker="Products — New" />
      <div className="p-5 lg:px-10 lg:py-8">
        <Link href="/admin/products" className="type-label link-rule">← All products</Link>
        <div className="mt-6">
          <ProductForm collections={collections} />
        </div>
      </div>
    </>
  )
}
