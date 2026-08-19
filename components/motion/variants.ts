import type { Variants } from 'motion/react'

/**
 * Every animation in the project derives from these. Nothing bounces,
 * nothing springs, nothing rotates. Subtle and slow reads as expensive;
 * fast and bouncy reads as a template.
 */
export const EASE = [0.16, 1, 0.3, 1] as const

export const DURATION = {
  fast: 0.2,
  base: 0.5,
  slow: 0.9,
} as const

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: DURATION.base, ease: EASE } },
}

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: DURATION.base, ease: EASE } },
}

export const staggerChildren: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
}

/** Masked line rise, for the hero headline. */
export const lineRise: Variants = {
  hidden: { y: '110%' },
  show: { y: 0, transition: { duration: DURATION.slow, ease: EASE } },
}

/** Applied when prefers-reduced-motion is set: fade only, no movement. */
export const reducedVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.2 } },
}
