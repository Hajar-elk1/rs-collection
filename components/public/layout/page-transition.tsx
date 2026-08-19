'use client'

import { m, useReducedMotion } from 'motion/react'

/**
 * Used from template.tsx, which remounts on every navigation. A short fade
 * only — sliding whole pages around gets tiring by the third click.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion()

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduced ? 0.01 : 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </m.div>
  )
}
