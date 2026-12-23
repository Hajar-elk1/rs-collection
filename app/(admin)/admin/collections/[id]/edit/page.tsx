import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AdminHeader } from '@/components/admin/admin-header'
import { CollectionForm } from '@/components/admin/collection-form'
import { requireAdmin } from '@/lib/auth/require-admin'
import { getCollectionById } from '@/lib/data/collections'

export const dynamic = 'force-dynamic'

export default async function EditCollectionPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const [session, { id }] = await Promise.all([requireAdmin(), params])

  const collection = await getCollectionById(id)
  if (!collection) notFound()

  return (
    <>
      <AdminHeader email={session.email} title={collection.name} kicker="Collections — Edit" />
      <div className="p-5 lg:px-10 lg:py-8">
        <div className="flex items-center justify-between gap-4">
          <Link href="/admin/collections" className="type-label link-rule">← All collections</Link>
          {collection.status === 'live' && (
            <Link
              href={`/collections/${collection.slug}`}
              target="_blank"
              className="type-label link-rule text-[color:var(--color-ink-faint)]"
            >
              View on site ↗
            </Link>
          )}
        </div>
        <div className="mt-6">
          <CollectionForm collection={collection} />
        </div>
      </div>
    </>
  )
}
