import Link from 'next/link'
import { AdminHeader } from '@/components/admin/admin-header'
import { CollectionForm } from '@/components/admin/collection-form'
import { requireAdmin } from '@/lib/auth/require-admin'

export const dynamic = 'force-dynamic'

export default async function NewCollectionPage() {
  const session = await requireAdmin()

  return (
    <>
      <AdminHeader email={session.email} title="New collection" kicker="Collections — New" />
      <div className="p-5 lg:px-10 lg:py-8">
        <Link href="/admin/collections" className="type-label link-rule">← All collections</Link>
        <div className="mt-6">
          <CollectionForm />
        </div>
      </div>
    </>
  )
}
