'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
// lucide-react v1 removed brand icons for trademark reasons. AtSign reads as
// a social handle and sits beside the word "Instagram", which is nominative
// use and safe. Don't redraw the logo.
import { AtSign } from 'lucide-react'
import { MobileMenu } from './mobile-menu'
import { cn } from '@/lib/cn'

export interface NavLink { label: string; href: string }

export const NAV_LINKS: NavLink[] = [
  { label: 'Collections', href: '/collections' },
  { label: 'New arrivals', href: '/collections?filter=new' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

/**
 * There is no login link here, and no account icon. Customers never sign in,
 * so the admin entrance appears nowhere in customer navigation.
 */
export function Navbar({ brandName, instagramUrl }: { brandName: string; instagramUrl: string | null }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setMenuOpen(false) }, [pathname])

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-50 transition-colors duration-500',
          scrolled
            ? 'bg-[color:var(--color-paper)]/92 backdrop-blur-sm border-b border-[color:var(--color-line)]'
            : 'bg-[color:var(--color-paper)] border-b border-transparent',
        )}
      >
        <nav className="shell grid grid-cols-[1fr_auto_1fr] items-center h-16 md:h-20" aria-label="Main">
          <ul className="hidden md:flex items-center gap-7">
            {NAV_LINKS.slice(0, 3).map((link) => (
              <li key={link.label}>
                <Link href={link.href} className="type-label link-rule">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <span className="md:hidden" />

          <Link href="/" className="type-label text-[0.8rem] tracking-[0.32em] font-semibold">
            {brandName}
          </Link>

          <div className="flex items-center justify-end gap-7">
            <Link href="/contact" className="type-label link-rule hidden md:inline-block">
              Contact
            </Link>
            {instagramUrl && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="type-label link-rule hidden md:inline-flex items-center gap-2"
              >
                <AtSign size={13} strokeWidth={1.5} aria-hidden />
                Instagram
              </a>
            )}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="md:hidden type-label py-2 -mr-1"
              aria-label="Open menu"
              aria-expanded={menuOpen}
            >
              Menu
            </button>
          </div>
        </nav>
      </header>

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        links={NAV_LINKS}
        brandName={brandName}
        instagramUrl={instagramUrl}
      />
    </>
  )
}
