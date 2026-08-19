'use client'

export default function PublicError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="shell section-y text-center">
      <p className="type-label text-[color:var(--color-ink-faint)]">Error</p>
      <h1 className="type-display-m mt-6">This page didn&apos;t load</h1>
      <p className="mt-4 text-[color:var(--color-ink-muted)] max-w-md mx-auto">
        Reload and it will usually come back. If not, message us on Instagram
        and we&apos;ll help you place the order directly.
      </p>
      <button onClick={reset} className="btn-solid type-label mt-10">Reload</button>
    </div>
  )
}
