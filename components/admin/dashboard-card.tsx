import Link from 'next/link'
import { cn } from '@/lib/cn'

export function DashboardCard({
  label, value, hint, href, emphasis,
}: {
  label: string
  value: string | number
  hint?: string
  href?: string
  emphasis?: boolean
}) {
  const body = (
    <div
      className={cn(
        'border p-5 h-full transition-colors',
        emphasis
          ? 'border-[color:var(--color-accent)]'
          : 'border-[color:var(--color-line)]',
        href && 'hover:border-[color:var(--color-ink)]',
      )}
    >
      <p className="type-label text-[color:var(--color-ink-faint)]">{label}</p>
      <p
        className={cn(
          'mt-3 text-2xl tabular-nums',
          emphasis && 'text-[color:var(--color-accent)]',
        )}
      >
        {value}
      </p>
      {hint && <p className="type-caption mt-1.5 text-[color:var(--color-ink-faint)]">{hint}</p>}
    </div>
  )

  return href ? <Link href={href} className="block h-full">{body}</Link> : body
}
