'use client'

import { useRef } from 'react'
import { m, useScroll, useTransform, useReducedMotion } from 'motion/react'

/**
 * Subtle vertical drift on an image as it passes through the viewport.
 * Distance is small by design — a parallax you notice is a parallax that
 * looks cheap.
 */
export function Parallax({
  children,
  distance = 40,
  className,
}: {
  children: React.ReactNode
  distance?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const y = useTransform(scrollYProgress, [0, 1], [distance, -distance])

  if (reduced) return <div className={className}>{children}</div>

  return (
    <div ref={ref} className={className}>
      <m.div style={{ y }} className="h-full w-full">
        {children}
      </m.div>
    </div>
  )
}
