'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { X } from 'lucide-react'
import type { NavLink } from './navbar'

/** Full-screen takeover. Links rise in sequence; the panel itself wipes up. */
export function MobileMenu({
  open, onClose, links, brandName, instagramUrl,
}: {
  open: boolean
  onClose: () => void
  links: NavLink[]
  brandName: string
  instagramUrl: string | null
}) {
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <m.div
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          initial={reduced ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
          animate={reduced ? { opacity: 1 } : { clipPath: 'inset(0 0 0% 0)' }}
          exit={reduced ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[60] bg-[color:var(--color-ink)] text-[color:var(--color-paper)] md:hidden"
        >
          <div className="shell flex items-center justify-between h-16">
            <span className="type-label tracking-[0.28em]">{brandName}</span>
            <button type="button" onClick={onClose} aria-label="Close menu" className="p-2 -mr-2">
              <X size={20} strokeWidth={1.25} />
            </button>
          </div>

          <nav className="shell mt-10">
            <ul>
              {links.map((link, index) => (
                <m.li
                  key={link.label}
                  initial={{ opacity: 0, y: reduced ? 0 : 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.14 + index * 0.06, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="border-b border-white/10"
                >
                  <Link href={link.href} onClick={onClose} className="block py-5 type-display-m">
                    {link.label}
                  </Link>
                </m.li>
              ))}
            </ul>

            {instagramUrl && (
              <m.a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.45 }}
                className="type-label mt-12 inline-block text-white/60"
              >
                Instagram
              </m.a>
            )}
          </nav>
        </m.div>
      )}
    </AnimatePresence>
  )
}
