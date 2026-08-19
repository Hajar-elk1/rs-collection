'use client'

import { m, useReducedMotion } from 'motion/react'
import { fadeUp, reducedVariants } from './variants'

interface RevealProps {
  children: React.ReactNode
  className?: string
  delay?: number
  as?: 'div' | 'section' | 'li' | 'article'
}

/** Scroll-triggered reveal. Fires once, never on the way back up. */
export function Reveal({ children, className, delay = 0, as = 'div' }: RevealProps) {
  const reduced = useReducedMotion()
  const Component = m[as]

  return (
    <Component
      className={className}
      variants={reduced ? reducedVariants : fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-80px' }}
      transition={{ delay }}
    >
      {children}
    </Component>
  )
}
