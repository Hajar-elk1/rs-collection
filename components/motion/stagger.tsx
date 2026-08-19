'use client'

import { m, useReducedMotion } from 'motion/react'
import { fadeUp, reducedVariants, staggerChildren } from './variants'

export function Stagger({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <m.div
      className={className}
      variants={staggerChildren}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
    >
      {children}
    </m.div>
  )
}

export function StaggerItem({ children, className }: { children: React.ReactNode; className?: string }) {
  const reduced = useReducedMotion()
  return (
    <m.div className={className} variants={reduced ? reducedVariants : fadeUp}>
      {children}
    </m.div>
  )
}
