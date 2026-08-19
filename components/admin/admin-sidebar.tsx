'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Package, Layers, ShoppingBag, Settings } from 'lucide-react'
import { cn } from '@/lib/cn'

const NAV = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/collections', label: 'Collections', icon: Layers },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
]

/**
 * Different visual language from the storefront on purpose: no serif, no
 * Framer Motion, dense. It's a tool, not a campaign.
 */
export function AdminSidebar({ brandName }: { brandName: string }) {
  const pathname = usePathname()

  return (
    <>
      {/* Desktop rail */}
      <aside className="hidden lg:flex lg:flex-col w-56 shrink-0 border-r border-[color:var(--color-line)] h-screen sticky top-0">
        <div className="px-5 h-16 flex items-center border-b border-[color:var(--color-line)]">
          <span className="type-label tracking-[0.2em]">{brandName}</span>
        </div>

        <nav className="flex-1 p-3" aria-label="Admin">
          <ul className="space-y-0.5">
            {NAV.map((item) => (
              <li key={item.href}>
                <NavItem item={item} pathname={pathname} />
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-5 border-t border-[color:var(--color-line)]">
          <Link href="/" target="_blank" className="type-label text-[color:var(--color-ink-faint)] link-rule">
            View site
          </Link>
        </div>
      </aside>

      {/* Mobile bottom bar — you will check orders from your phone. */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-[color:var(--color-paper)] border-t border-[color:var(--color-line)] pb-[env(safe-area-inset-bottom)]"
        aria-label="Admin"
      >
        <ul className="grid grid-cols-5">
          {NAV.map((item) => {
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href)
            const Icon = item.icon
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex flex-col items-center gap-1.5 py-3 transition-colors',
                    active ? 'text-[color:var(--color-ink)]' : 'text-[color:var(--color-ink-faint)]',
                  )}
                >
                  <Icon size={17} strokeWidth={1.5} aria-hidden />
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

function NavItem({
  item, pathname,
}: {
  item: (typeof NAV)[number]
  pathname: string
}) {
  const active = item.exact ? pathname === item.href : pathname.startsWith(item.href)
  const Icon = item.icon

  return (
    <Link
      href={item.href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 text-sm transition-colors',
        active
          ? 'bg-[color:var(--color-ink)] text-[color:var(--color-paper)]'
          : 'text-[color:var(--color-ink-muted)] hover:bg-[color:var(--color-paper-alt)] hover:text-[color:var(--color-ink)]',
      )}
    >
      <Icon size={15} strokeWidth={1.5} aria-hidden />
      {item.label}
    </Link>
  )
}
