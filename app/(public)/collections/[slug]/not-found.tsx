import Link from 'next/link'

export default function CollectionNotFound() {
  return (
    <div className="shell section-y text-center">
      <p className="type-label text-[color:var(--color-ink-faint)]">Not found</p>
      <h1 className="type-display-m mt-6">This collection is no longer listed</h1>
      <p className="mt-4 text-[color:var(--color-ink-muted)] max-w-md mx-auto">
        It may have been retired from the site. Every current drop is on the collections page.
      </p>
      <Link href="/collections" className="btn-solid type-label mt-10">
        See all collections
      </Link>
    </div>
  )
}
