'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Package, Layers, ShoppingBag, Settings, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/cn'

const NAV = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingBag, badge: 'pending' as const },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/collections', label: 'Collections', icon: Layers },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
]

/**
 * The back office rail: ink, like the storefront's ordering band, so the
 * tool and the shop read as one house. Dense and quiet otherwise; the only
 * colour is the pending-orders count, because that is the one thing that
 * needs you.
 */
export function AdminSidebar({
  brandName,
  email,
  pending = 0,
}: {
  brandName: string
  email?: string
  pending?: number
}) {
  const pathname = usePathname()
  const isActive = (item: (typeof NAV)[number]) => ('exact' in item && item.exact ? pathname === item.href : pathname.startsWith(item.href))

  return (
    <>
      {/* Desktop rail */}
      <aside className="hidden lg:flex lg:flex-col w-60 shrink-0 h-screen sticky top-0 bg-[color:var(--color-ink)] text-[color:var(--color-paper)]">
        <div className="px-6 pt-7 pb-8">
          <p className="type-shout-s text-[1.65rem] leading-[0.9]">{brandName}</p>
          <p className="type-label mt-2 text-[color:var(--color-paper)]/45">Back office</p>
        </div>

        <nav className="flex-1 px-3" aria-label="Admin">
          <ul className="space-y-1">
            {NAV.map((item) => {
              const active = isActive(item)
              const Icon = item.icon
              const count = 'badge' in item ? pending : 0
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'group relative flex items-center gap-3 px-3 py-2.5 text-sm transition-colors',
                      active
                        ? 'bg-[color:var(--color-paper)] text-[color:var(--color-ink)]'
                        : 'text-[color:var(--color-paper)]/60 hover:bg-[color:var(--color-paper)]/[0.07] hover:text-[color:var(--color-paper)]',
                    )}
                  >
                    <Icon size={15} strokeWidth={1.5} aria-hidden />
                    <span className="flex-1">{item.label}</span>
                    {count > 0 && (
                      <span
                        className="min-w-5 h-5 px-1.5 grid place-items-center rounded-full bg-[color:var(--color-accent-soft)] text-[11px] font-medium tabular-nums text-white"
                        aria-label={`${count} pending`}
                      >
                        {count}
                      </span>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="px-6 py-6 space-y-4 border-t border-[color:var(--color-paper)]/10">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between type-label text-[color:var(--color-paper)]/70 hover:text-[color:var(--color-paper)]"
          >
            View the shop <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden />
          </Link>
          {email && (
            <p className="truncate text-xs text-[color:var(--color-paper)]/40" title={email}>
              {email}
            </p>
          )}
        </div>
      </aside>

      {/* Mobile bottom bar — you will check orders from your phone. */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-[color:var(--color-ink)] text-[color:var(--color-paper)] pb-[env(safe-area-inset-bottom)]"
        aria-label="Admin"
      >
        <ul className="grid grid-cols-5">
          {NAV.map((item) => {
            const active = isActive(item)
            const Icon = item.icon
            const count = 'badge' in item ? pending : 0
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative flex flex-col items-center gap-1.5 py-3 transition-colors',
                    active ? 'text-[color:var(--color-paper)]' : 'text-[color:var(--color-paper)]/45',
                  )}
                >
                  {active && <span className="absolute top-0 inset-x-5 h-0.5 bg-[color:var(--color-accent-soft)]" aria-hidden />}
                  <span className="relative">
                    <Icon size={17} strokeWidth={1.5} aria-hidden />
                    {count > 0 && (
                      <span className="absolute -right-2.5 -top-1.5 min-w-4 h-4 px-1 grid place-items-center rounded-full bg-[color:var(--color-accent-soft)] text-[9px] font-medium text-white">
                        {count}
                      </span>
                    )}
                  </span>
                  <span className="text-[9px] tracking-[0.1em] uppercase">{item.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}
