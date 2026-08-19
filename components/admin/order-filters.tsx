'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { ORDER_STATUSES } from '@/types'
import { cn } from '@/lib/cn'

/**
 * Filters live in the URL, so a filtered view is bookmarkable, shareable and
 * survives the back button. Storing this in React state would break all three.
 */
export function OrderFilters() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const currentStatus = searchParams.get('status') ?? 'all'
  const [search, setSearch] = useState(searchParams.get('q') ?? '')

  // Debounced so typing doesn't fire a query per keystroke.
  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString())
      if (search.trim()) params.set('q', search.trim())
      else params.delete('q')
      params.delete('page')

      const next = params.toString()
      router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false })
    }, 350)

    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  function setStatus(status: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (status === 'all') params.delete('status')
    else params.set('status', status)
    params.delete('page')

    const next = params.toString()
    router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false })
  }

  return (
    <div className="space-y-4">
      <div className="relative max-w-sm">
        <Search
          size={14}
          strokeWidth={1.5}
          className="absolute left-0 top-1/2 -translate-y-1/2 text-[color:var(--color-ink-faint)]"
          aria-hidden
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Order number, name, phone or city"
          aria-label="Search orders"
          className="field pl-6"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <FilterChip label="All" active={currentStatus === 'all'} onClick={() => setStatus('all')} />
        {ORDER_STATUSES.map((status) => (
          <FilterChip
            key={status}
            label={status.charAt(0).toUpperCase() + status.slice(1)}
            active={currentStatus === status}
            onClick={() => setStatus(status)}
          />
        ))}
      </div>
    </div>
  )
}

function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'type-label px-3 py-2 border transition-colors',
        active
          ? 'bg-[color:var(--color-ink)] text-[color:var(--color-paper)] border-[color:var(--color-ink)]'
          : 'border-[color:var(--color-line)] text-[color:var(--color-ink-muted)] hover:border-[color:var(--color-ink)]',
      )}
    >
      {label}
    </button>
  )
}
