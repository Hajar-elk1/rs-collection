import Link from 'next/link'

export default function OrderNotFound() {
  return (
    <div className="p-8">
      <p className="type-label text-[color:var(--color-ink-faint)]">Not found</p>
      <h1 className="type-heading mt-3">That order doesn&apos;t exist</h1>
      <p className="type-caption mt-2 text-[color:var(--color-ink-muted)]">
        It may have been deleted.
      </p>
      <Link href="/admin/orders" className="btn-outline type-label mt-6 px-6 py-3">
        Back to orders
      </Link>
    </div>
  )
}
