'use client'

import Image from 'next/image'
import { useRef } from 'react'
import { m, useReducedMotion, useScroll, useTransform } from 'motion/react'

/** One photograph across the full width, slowly settling as it scrolls in. */
export function DetailBand({ imageSrc, label, caption }: { imageSrc: string; label: string; caption: string }) {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 1], [reduced ? 1 : 1.18, 1])
  const y = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : -40, reduced ? 0 : 40])

  return (
    <section ref={ref} className="relative h-[78svh] min-h-[420px] overflow-hidden md:h-[92svh]">
      <m.div style={{ scale, y }} className="absolute inset-0">
        <Image src={imageSrc} alt="" fill sizes="100vw" className="object-cover" />
      </m.div>
      <div className="absolute bottom-5 left-5 flex max-w-[calc(100%-2.5rem)] items-baseline gap-4 bg-[color:var(--color-paper)] px-4 py-3 md:bottom-10 md:left-10">
        <span className="type-label shrink-0 text-[color:var(--color-accent)]">{label}</span>
        <span className="type-aside text-lg leading-snug">{caption}</span>
      </div>
    </section>
  )
}
