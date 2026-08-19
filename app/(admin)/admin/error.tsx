'use client'

export default function AdminError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="p-8">
      <div className="border border-[color:var(--color-line)] p-8 max-w-lg">
        <p className="type-label text-[color:var(--color-accent)]">Error</p>
        <h2 className="type-heading mt-3">That didn&apos;t load</h2>
        <p className="type-caption mt-3 text-[color:var(--color-ink-muted)]">
          {error.message.includes('NOT_AUTHORIZED')
            ? 'Your session may have expired. Sign in again.'
            : 'The database request failed. Retry, and check your Supabase project is reachable.'}
        </p>
        <button onClick={reset} className="btn-outline type-label mt-6 px-6 py-3">
          Retry
        </button>
      </div>
    </div>
  )
}
