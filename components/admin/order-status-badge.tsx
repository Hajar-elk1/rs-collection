import type { OrderStatus } from '@/types'

const STYLES: Record<OrderStatus, { label: string; fg: string; bg: string }> = {
  pending:   { label: 'Pending',   fg: 'var(--color-status-pending-fg)',   bg: 'var(--color-status-pending-bg)' },
  confirmed: { label: 'Confirmed', fg: 'var(--color-status-confirmed-fg)', bg: 'var(--color-status-confirmed-bg)' },
  preparing: { label: 'Preparing', fg: 'var(--color-status-preparing-fg)', bg: 'var(--color-status-preparing-bg)' },
  shipped:   { label: 'Shipped',   fg: 'var(--color-status-shipped-fg)',   bg: 'var(--color-status-shipped-bg)' },
  delivered: { label: 'Delivered', fg: 'var(--color-status-delivered-fg)', bg: 'var(--color-status-delivered-bg)' },
  cancelled: { label: 'Cancelled', fg: 'var(--color-status-cancelled-fg)', bg: 'var(--color-status-cancelled-bg)' },
}

/** Flat, 1px-bordered pills. No gradients — this is a data table, not a hero. */
export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const style = STYLES[status]
  return (
    <span
      className="type-label inline-flex items-center px-2.5 py-1.5 border whitespace-nowrap"
      style={{ color: style.fg, backgroundColor: style.bg, borderColor: style.fg }}
    >
      {style.label}
    </span>
  )
}

export function ProductStatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    published: 'Published',
    draft: 'Draft',
    hidden: 'Hidden',
    sold_out: 'Sold out',
  }
  const emphasised = status === 'published'

  return (
    <span
      className={`type-label inline-flex items-center px-2.5 py-1.5 border ${
        emphasised
          ? 'bg-[color:var(--color-ink)] text-[color:var(--color-paper)] border-[color:var(--color-ink)]'
          : 'border-[color:var(--color-line)] text-[color:var(--color-ink-muted)]'
      }`}
    >
      {map[status] ?? status}
    </span>
  )
}

export function CollectionStatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    live: 'Live',
    coming_soon: 'Coming soon',
    draft: 'Draft',
    archived: 'Archived',
  }
  return (
    <span
      className={`type-label inline-flex items-center px-2.5 py-1.5 border ${
        status === 'live'
          ? 'bg-[color:var(--color-ink)] text-[color:var(--color-paper)] border-[color:var(--color-ink)]'
          : 'border-[color:var(--color-line)] text-[color:var(--color-ink-muted)]'
      }`}
    >
      {map[status] ?? status}
    </span>
  )
}
