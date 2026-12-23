'use client'

import { useState } from 'react'
import type { DayPoint } from '@/lib/data/stats'

const fmtDay = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { ...opts, timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`))

const fmtMad = (cents: number) =>
  `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(cents / 100)} MAD`

/**
 * Orders per day, one series: bars in ink on the paper surface, a recessive
 * grid, a tooltip per bar on hover or focus, and a table for screen readers.
 * Today is labelled, not recoloured.
 */
export function OrdersChart({ series }: { series: DayPoint[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(1, ...series.map((d) => d.orders))
  // a round ceiling so the gridlines land on whole orders
  const ceil = max <= 4 ? 4 : Math.ceil(max / 4) * 4
  const ticks = [0, ceil / 2, ceil]
  const total = series.reduce((s, d) => s + d.orders, 0)
  const value = series.reduce((s, d) => s + d.value_cents, 0)

  return (
    <figure className="border border-[color:var(--color-line)] bg-[color:var(--color-paper)] p-5 lg:p-6">
      <figcaption className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="type-label text-[color:var(--color-ink-faint)]">Orders, last {series.length} days</p>
          <p className="type-shout-s mt-2 text-[2.6rem] leading-none tabular-nums">{total}</p>
        </div>
        <p className="type-caption text-[color:var(--color-ink-muted)] tabular-nums">
          {fmtMad(value)} <span className="text-[color:var(--color-ink-faint)]">· cancelled excluded</span>
        </p>
      </figcaption>

      <div className="relative mt-6 flex gap-3" aria-hidden>
        {/* y axis */}
        <div className="relative w-6 shrink-0 h-40">
          {ticks.map((t) => (
            <span
              key={t}
              className="absolute right-0 -translate-y-1/2 text-[10px] tabular-nums text-[color:var(--color-ink-faint)]"
              style={{ bottom: `calc(${(t / ceil) * 100}% - 0.5em)`, transform: 'none' }}
            >
              {t}
            </span>
          ))}
        </div>

        <div className="relative flex-1">
          {/* gridlines */}
          <div className="absolute inset-x-0 top-0 h-40">
            {ticks.map((t) => (
              <span
                key={t}
                className={`absolute inset-x-0 h-px ${t === 0 ? 'bg-[color:var(--color-ink)]/40' : 'bg-[color:var(--color-line)]/70'}`}
                style={{ bottom: `${(t / ceil) * 100}%` }}
              />
            ))}
          </div>

          {/* bars: 2px gaps, rounded data ends anchored to the baseline */}
          <div className="relative flex h-40 items-end gap-[2px]">
            {series.map((d, i) => {
              const h = (d.orders / ceil) * 100
              const active = hover === i
              return (
                <button
                  key={d.date}
                  type="button"
                  tabIndex={-1}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  className="group relative flex h-full flex-1 items-end"
                >
                  <span
                    className={`block w-full rounded-t-[4px] transition-colors ${
                      active ? 'bg-[color:var(--color-accent)]' : 'bg-[color:var(--color-ink)]'
                    }`}
                    style={{ height: d.orders ? `max(${h}%, 3px)` : '0' }}
                  />
                  {active && (
                    <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap border border-[color:var(--color-line)] bg-[color:var(--color-paper)] px-3 py-2 text-left shadow-[0_6px_20px_-8px_rgba(21,18,13,.35)]">
                      <span className="block type-label text-[color:var(--color-ink-faint)]">
                        {fmtDay(d.date, { weekday: 'short', day: 'numeric', month: 'short' })}
                      </span>
                      <span className="mt-1 block text-sm tabular-nums text-[color:var(--color-ink)]">
                        {d.orders} {d.orders === 1 ? 'order' : 'orders'} · {fmtMad(d.value_cents)}
                      </span>
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {/* x labels: first, middle, today */}
          <div className="mt-2 flex gap-[2px] text-[10px] text-[color:var(--color-ink-faint)]">
            {series.map((d, i) => (
              <span key={d.date} className="flex-1 text-center tabular-nums">
                {i === series.length - 1 ? 'Today' : i === 0 || i === Math.floor(series.length / 2) ? fmtDay(d.date, { day: 'numeric', month: 'short' }) : ''}
              </span>
            ))}
          </div>
        </div>
      </div>

      <table className="sr-only">
        <caption>Orders per day</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Orders</th>
            <th scope="col">Value</th>
          </tr>
        </thead>
        <tbody>
          {series.map((d) => (
            <tr key={d.date}>
              <td>{d.date}</td>
              <td>{d.orders}</td>
              <td>{fmtMad(d.value_cents)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
