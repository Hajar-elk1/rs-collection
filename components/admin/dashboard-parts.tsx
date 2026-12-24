import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react'
import type { DashboardStats } from '@/types'
import type { LowStockItem } from '@/lib/data/stats'
import { site } from '@/lib/site'

const TZ = 'Africa/Casablanca'

/* ------------------------------------------------------------- greeting */

/**
 * The opening line answers "what needs me?" before any number does.
 */
export function Greeting({ stats, now = new Date() }: { stats: DashboardStats; now?: Date }) {
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: TZ }).format(now))
  const part = hour < 5 ? 'Good night' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const date = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ }).format(now)

  const pending = stats.pending_orders
  const low = stats.low_stock_products
  const line =
    pending > 0
      ? `${pending} ${pending === 1 ? 'order is' : 'orders are'} waiting for your confirmation.`
      : stats.total_products === 0
        ? 'The shop is ready. Add your first piece to open it.'
        : 'Nothing is waiting on you. Every order is handled.'

  return (
    <section className="relative overflow-hidden bg-[color:var(--color-ink)] text-[color:var(--color-paper)]">
      <div className="relative z-10 flex flex-col gap-8 p-6 lg:flex-row lg:items-end lg:justify-between lg:p-10">
        <div className="max-w-2xl">
          <p className="type-label text-[color:var(--color-paper)]/50">{date}</p>
          <h2 className="type-shout mt-4 text-[clamp(2.4rem,5vw,4.4rem)] leading-[0.88]">
            {part}<span className="text-[color:var(--color-accent-soft)]">.</span>
          </h2>
          <p className="mt-4 font-[family-name:var(--font-display)] text-[clamp(1.35rem,2.2vw,1.9rem)] leading-tight text-[color:var(--color-paper)]/85">
            {line}
            {low > 0 && pending > 0 && (
              <span className="text-[color:var(--color-rose)]"> {low} {low === 1 ? 'piece is' : 'pieces are'} running low.</span>
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {pending > 0 ? (
            <Link
              href="/admin/orders?status=pending"
              className="group inline-flex items-center gap-3 bg-[color:var(--color-paper)] px-5 py-3.5 type-label text-[color:var(--color-ink)]"
            >
              Confirm orders
              <ArrowRight size={14} strokeWidth={1.5} className="transition-transform group-hover:translate-x-1" />
            </Link>
          ) : (
            <Link
              href="/admin/products/new"
              className="group inline-flex items-center gap-3 bg-[color:var(--color-paper)] px-5 py-3.5 type-label text-[color:var(--color-ink)]"
            >
              <Plus size={14} strokeWidth={1.5} /> New product
            </Link>
          )}
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-2 border border-[color:var(--color-paper)]/25 px-5 py-3.5 type-label text-[color:var(--color-paper)] hover:border-[color:var(--color-paper)]"
          >
            View the shop <ArrowUpRight size={13} strokeWidth={1.5} />
          </Link>
        </div>
      </div>
      {/* the house mark, oversized and cropped */}
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-[0.18em] right-[-0.04em] type-mega text-[22vw] leading-none text-[color:var(--color-paper)]/[0.045] lg:text-[13vw]"
      >
        {site.mark}
      </span>
    </section>
  )
}

/* ------------------------------------------------------------------ kpi */

export function Kpi({
  label,
  value,
  hint,
  href,
  alert,
}: {
  label: string
  value: string | number
  hint?: string
  href?: string
  alert?: boolean
}) {
  const body = (
    <div
      className={`group relative flex h-full flex-col justify-between gap-6 border p-5 transition-colors lg:p-6 ${
        alert
          ? 'border-[color:var(--color-accent)] bg-[color:var(--color-accent)] text-[color:var(--color-paper)]'
          : 'border-[color:var(--color-line)] bg-[color:var(--color-paper)] hover:border-[color:var(--color-ink)]'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className={`type-label ${alert ? 'text-[color:var(--color-paper)]/70' : 'text-[color:var(--color-ink-faint)]'}`}>{label}</p>
        {href && (
          <ArrowUpRight
            size={14}
            strokeWidth={1.5}
            className="opacity-40 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
            aria-hidden
          />
        )}
      </div>
      <div>
        <p className="type-shout-s text-[clamp(2.2rem,3.4vw,3rem)] leading-none tabular-nums">{value}</p>
        {hint && (
          <p className={`type-caption mt-2 ${alert ? 'text-[color:var(--color-paper)]/75' : 'text-[color:var(--color-ink-faint)]'}`}>{hint}</p>
        )}
      </div>
    </div>
  )
  return href ? (
    <Link href={href} className="block h-full">
      {body}
    </Link>
  ) : (
    body
  )
}

/* ------------------------------------------------------------- pipeline */

const STAGES = [
  { key: 'pending_orders', status: 'pending', label: 'Pending', note: 'Confirm on WhatsApp' },
  { key: 'confirmed_orders', status: 'confirmed', label: 'Confirmed', note: 'Ready to prepare' },
  { key: 'preparing_orders', status: 'preparing', label: 'Preparing', note: 'Being packed' },
  { key: 'shipped_orders', status: 'shipped', label: 'Shipped', note: 'On the way' },
  { key: 'delivered_orders', status: 'delivered', label: 'Delivered', note: 'In their hands' },
] as const

/**
 * Where every order is, left to right, in the order it travels. Counts, not
 * colours: the stage name carries the meaning.
 */
export function Pipeline({ stats }: { stats: DashboardStats }) {
  return (
    <section>
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="type-label text-[color:var(--color-ink-faint)]">Order pipeline</h2>
        <Link href="/admin/orders?status=cancelled" className="type-caption text-[color:var(--color-ink-faint)] link-rule">
          {stats.cancelled_orders} cancelled
        </Link>
      </div>
      <ol className="grid grid-cols-2 border-l border-t border-[color:var(--color-line)] sm:grid-cols-5">
        {STAGES.map((stage, i) => {
          const count = stats[stage.key]
          const first = i === 0
          return (
            <li key={stage.key} className="border-b border-r border-[color:var(--color-line)]">
              <Link
                href={`/admin/orders?status=${stage.status}`}
                className="group relative block h-full p-4 transition-colors hover:bg-[color:var(--color-paper-alt)] lg:p-5"
              >
                <span className="type-label text-[color:var(--color-ink-faint)]">
                  {String(i + 1).padStart(2, '0')} {stage.label}
                </span>
                <span
                  className={`mt-3 block type-shout-s text-[2.2rem] leading-none tabular-nums ${
                    first && count > 0 ? 'text-[color:var(--color-accent)]' : count === 0 ? 'text-[color:var(--color-ink-faint)]' : ''
                  }`}
                >
                  {count}
                </span>
                <span className="type-caption mt-2 block text-[color:var(--color-ink-muted)]">{stage.note}</span>
                {i < STAGES.length - 1 && (
                  <ArrowRight
                    size={14}
                    strokeWidth={1.25}
                    className="absolute right-3 top-4 hidden text-[color:var(--color-ink-faint)] sm:block"
                    aria-hidden
                  />
                )}
              </Link>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

/* ------------------------------------------------------------ low stock */

export function LowStock({ items }: { items: LowStockItem[] }) {
  return (
    <section className="flex h-full flex-col border border-[color:var(--color-line)] bg-[color:var(--color-paper)]">
      <div className="flex items-baseline justify-between border-b border-[color:var(--color-line)] px-5 py-4">
        <h2 className="type-label text-[color:var(--color-ink-faint)]">Running low</h2>
        <Link href="/admin/products" className="type-label link-rule">Stock</Link>
      </div>
      {items.length === 0 ? (
        <div className="grid flex-1 place-items-center px-5 py-10 text-center">
          <div>
            <p className="font-[family-name:var(--font-display)] text-2xl">All stocked.</p>
            <p className="type-caption mt-1 text-[color:var(--color-ink-faint)]">No size has three or fewer left.</p>
          </div>
        </div>
      ) : (
        <ul className="divide-y divide-[color:var(--color-line)]">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={`/admin/products/${item.productId}/edit`}
                className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-[color:var(--color-paper-alt)]"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm">{item.productName}</span>
                  <span className="type-caption text-[color:var(--color-ink-faint)]">
                    {item.size} · {item.color}
                  </span>
                </span>
                <span
                  className={`shrink-0 type-label tabular-nums ${item.stock === 0 ? 'text-[color:var(--color-accent)]' : ''}`}
                >
                  {item.stock === 0 ? 'Sold out' : `${item.stock} left`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

/* -------------------------------------------------------- quick actions */

const ACTIONS = [
  { href: '/admin/products/new', label: 'Add a piece', note: 'Photos, sizes, price' },
  { href: '/admin/collections/new', label: 'Plan a drop', note: 'A new collection' },
  { href: '/admin/orders', label: 'Find an order', note: 'Search by name or phone' },
  { href: '/admin/settings', label: 'Shop settings', note: 'WhatsApp, banner, links' },
]

export function QuickActions() {
  return (
    <section>
      <h2 className="type-label mb-4 text-[color:var(--color-ink-faint)]">Shortcuts</h2>
      <div className="grid grid-cols-2 gap-px border border-[color:var(--color-line)] bg-[color:var(--color-line)] lg:grid-cols-4">
        {ACTIONS.map((a) => (
          <Link
            key={a.href}
            href={a.href}
            className="group flex items-center justify-between gap-3 bg-[color:var(--color-paper)] p-4 transition-colors hover:bg-[color:var(--color-ink)] hover:text-[color:var(--color-paper)] lg:p-5"
          >
            <span>
              <span className="block text-sm font-medium">{a.label}</span>
              <span className="type-caption opacity-60">{a.note}</span>
            </span>
            <ArrowRight size={15} strokeWidth={1.5} className="shrink-0 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        ))}
      </div>
    </section>
  )
}
