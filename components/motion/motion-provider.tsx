'use client'

import { LazyMotion, domAnimation, MotionConfig } from 'motion/react'

/**
 * LazyMotion + domAnimation loads roughly 5 kB of the animation runtime
 * instead of the full ~34 kB bundle. On Instagram mobile traffic over a
 * Moroccan 4G connection that difference is worth having.
 *
 * MotionConfig reducedMotion="user" makes every child respect the OS
 * setting without each component remembering to check.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  )
}
