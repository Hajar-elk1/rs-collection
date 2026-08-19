import Link from 'next/link'
import { cn } from '@/lib/cn'

/** An empty screen is an invitation to act, not a dead end. */
export function EmptyState({
  title, description, actionLabel, actionHref, className,
}: {
  title: string
  description?: string
  actionLabel?: string
  actionHref?: string
  className?: string
}) {
  return (
    <div className={cn('py-24 text-center border-t border-[color:var(--color-line)]', className)}>
      <h3 className="type-heading">{title}</h3>
      {description && (
        <p className="mt-3 type-caption text-[color:var(--color-ink-muted)] max-w-sm mx-auto">
          {description}
        </p>
      )}
      {actionLabel && actionHref && (
        <Link href={actionHref} className="btn-solid type-label mt-8">
          {actionLabel}
        </Link>
      )}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="py-16 text-center border border-[color:var(--color-line)]">
      <p className="type-label text-[color:var(--color-accent)]">Error</p>
      <p className="mt-3 text-[color:var(--color-ink-muted)]">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-outline type-label mt-6">Try again</button>
      )}
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn('animate-pulse bg-[color:var(--color-paper-alt)]', className)} aria-hidden />
  )
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-block h-3.5 w-3.5 border border-current border-t-transparent rounded-full animate-spin',
        className,
      )}
      aria-hidden
    />
  )
}
