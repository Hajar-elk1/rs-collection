import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <p className="type-label text-[color:var(--color-ink-faint)]">404</p>
        <h1 className="type-display-m mt-6">This page isn&apos;t here</h1>
        <p className="mt-4 text-[color:var(--color-ink-muted)]">
          The link may be old, or the piece may have sold out and been retired.
        </p>
        <Link href="/" className="btn-solid type-label mt-10">
          Back to the homepage
        </Link>
      </div>
    </main>
  )
}
