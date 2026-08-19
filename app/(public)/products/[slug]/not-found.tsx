import Link from 'next/link'

export default function ProductNotFound() {
  return (
    <div className="shell section-y text-center">
      <p className="type-label text-[color:var(--color-ink-faint)]">Not found</p>
      <h1 className="type-display-m mt-6">This piece is no longer listed</h1>
      <p className="mt-4 text-[color:var(--color-ink-muted)] max-w-md mx-auto">
        It may have sold out and been retired from the site. The current drop
        is still up.
      </p>
      <Link href="/collections" className="btn-solid type-label mt-10">
        Browse collections
      </Link>
    </div>
  )
}
