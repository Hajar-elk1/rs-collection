'use client'

import Image from 'next/image'
import { useRef } from 'react'
import { m, useReducedMotion, useScroll, useTransform } from 'motion/react'

/**
 * Three lines, three colours, on ink. Each line slides in from its own side
 * as the section scrolls through the viewport, and settles flush left.
 */
export function Manifesto({
  lines,
  note,
  noteLabel,
  imageSrc,
}: {
  lines: [string, string, string]
  note: string
  noteLabel: string
  imageSrc: string
}) {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 20%'] })
  const x1 = useTransform(scrollYProgress, [0, 1], [reduced ? '0%' : '-14%', '0%'])
  const x2 = useTransform(scrollYProgress, [0, 1], [reduced ? '0%' : '22%', '0%'])
  const x3 = useTransform(scrollYProgress, [0, 1], [reduced ? '0%' : '-12%', '0%'])
  const imgScale = useTransform(scrollYProgress, [0, 1], [reduced ? 1 : 0.6, 1])

  return (
    <section ref={ref} className="overflow-hidden bg-[color:var(--color-ink)] text-[color:var(--color-paper)]">
      <div className="shell py-24 md:py-40">
        <p className="type-label text-white/45">( Our rule )</p>

        <div className="mt-10 md:mt-14">
          <m.p style={{ x: x1 }} className="type-mega text-[13vw] md:text-[11.5vw]">
            {lines[0]}
          </m.p>
          <div className="mt-[1vw] flex items-center gap-[2vw]">
            <m.div style={{ scale: imgScale }} className="frame relative hidden aspect-[4/5] w-[13vw] shrink-0 origin-left md:block">
              <Image src={imageSrc} alt="" fill sizes="14vw" className="object-cover" />
            </m.div>
            <m.p style={{ x: x2 }} className="type-mega text-[13vw] text-[color:var(--color-accent-soft)] md:text-[11.5vw]">
              {lines[1]}
            </m.p>
          </div>
          <m.p style={{ x: x3 }} className="type-mega mt-[1vw] text-[13vw] text-[color:var(--color-rose)] md:text-[11.5vw]">
            {lines[2]}
          </m.p>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/15 pt-8 md:mt-20 md:flex-row md:items-baseline md:gap-10">
          <p className="type-aside max-w-[30ch] text-3xl leading-tight md:text-4xl">{note}</p>
          <p className="type-label text-white/45">{noteLabel}</p>
        </div>
      </div>
    </section>
  )
}
