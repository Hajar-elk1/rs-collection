'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { m, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/cn'

/**
 * The brand name set edge to edge. Font size is measured, not guessed: the
 * text is laid out once at 100px, then scaled so it fills its container
 * exactly at any width, in any font fallback.
 *
 * `animate` rises the letters in on first paint.
 */
export function FitWordmark({
  text,
  className,
  animate = false,
  delay = 0,
  as: Tag = 'p',
}: {
  text: string
  className?: string
  animate?: boolean
  delay?: number
  as?: 'p' | 'h1' | 'span'
}) {
  const box = useRef<HTMLDivElement>(null)
  const probe = useRef<HTMLSpanElement>(null)
  const [size, setSize] = useState<number | null>(null)
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    const fit = () => {
      if (!box.current || !probe.current) return
      const natural = probe.current.getBoundingClientRect().width
      if (natural > 0) setSize((box.current.clientWidth / natural) * 100 * 0.995)
    }
    fit()
    document.fonts?.ready.then(fit)
    const ro = new ResizeObserver(fit)
    if (box.current) ro.observe(box.current)
    return () => ro.disconnect()
  }, [text])

  const letters = Array.from(text.toUpperCase())

  return (
    <div ref={box} className={cn('relative w-full', className)}>
      {/* measuring copy, never visible */}
      <span ref={probe} aria-hidden className="type-mega pointer-events-none absolute left-0 top-0 invisible" style={{ fontSize: 100 }}>
        {text.toUpperCase()}
      </span>
      <Tag
        aria-label={text}
        className="type-mega block"
        style={{ fontSize: size ?? '12vw', opacity: size ? 1 : 0 }}
      >
        {letters.map((ch, i) => (
          <span key={i} aria-hidden className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]">
            <m.span
              className="inline-block"
              initial={animate && !reduced ? { y: '105%' } : false}
              animate={size ? { y: 0 } : undefined}
              transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: delay + i * 0.045 }}
            >
              {ch === ' ' ? '\u00A0' : ch}
            </m.span>
          </span>
        ))}
      </Tag>
    </div>
  )
}
