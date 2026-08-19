'use client'

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <p className="type-label text-[color:var(--color-ink-faint)]">Error</p>
        <h1 className="type-display-m mt-6">Something broke on our side</h1>
        <p className="mt-4 text-[color:var(--color-ink-muted)]">
          Reload the page. If it keeps happening, message us on WhatsApp and
          we&apos;ll take the order there.
        </p>
        <button onClick={reset} className="btn-solid type-label mt-10">
          Try again
        </button>
      </div>
    </main>
  )
}
