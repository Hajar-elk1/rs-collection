import Link from 'next/link'
import { AdminHeader } from '@/components/admin/admin-header'
import { CollectionStatusBadge } from '@/components/admin/order-status-badge'
import { Table, Td, Th, Tr, TableEmpty } from '@/components/admin/data-table'
import { requireAdmin } from '@/lib/auth/require-admin'
import { getAllCollections } from '@/lib/data/collections'
import { formatDate } from '@/lib/format'

export const dynamic = 'force-dynamic'

export default async function AdminCollectionsPage() {
  const [session, collections] = await Promise.all([requireAdmin(), getAllCollections()])

  return (
    <>
      <AdminHeader email={session.email} title="Collections" />

      <div className="p-5 lg:px-10 lg:py-8 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <p className="type-caption text-[color:var(--color-ink-faint)]">
            {collections.length} {collections.length === 1 ? 'drop' : 'drops'}
          </p>
          <Link href="/admin/collections/new" className="btn-solid type-label px-6 py-3">
            Add collection
          </Link>
        </div>

        <Table>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Slug</Th>
              <Th>Release</Th>
              <Th>Order</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {collections.length === 0 && (
              <TableEmpty
                colSpan={5}
                title="No collections yet."
                description="Collections group your products into drops. Create one before adding products."
              />
            )}

            {collections.map((collection) => (
              <Tr key={collection.id}>
                <Td>
                  <Link href={`/admin/collections/${collection.id}/edit`} className="link-rule">
                    {collection.name}
                  </Link>
                </Td>
                <Td className="type-caption text-[color:var(--color-ink-faint)]">
                  /{collection.slug}
                </Td>
                <Td className="type-caption whitespace-nowrap">
                  {collection.release_date ? formatDate(collection.release_date) : '—'}
                </Td>
                <Td className="tabular-nums">{collection.sort_order}</Td>
                <Td><CollectionStatusBadge status={collection.status} /></Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      </div>
    </>
  )
}
