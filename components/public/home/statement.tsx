'use client'

import Image from 'next/image'
import { useRef } from 'react'
import { m, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'

/**
 * A paragraph read by scrolling: every word starts as a faint print and
 * inks in as it passes the reading line. Each "[n]" in the text becomes a
 * small rounded image set into the sentence, like a picture in a letter.
 */
export function Statement({
  index,
  text,
  images,
  aside,
}: {
  index: string
  text: string
  images: string[]
  aside?: string
}) {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 55%'] })

  const tokens = text.split(/\s+/)
  const total = tokens.length

  return (
    <section ref={ref} className="shell section-y">
      <div className="grid gap-8 md:grid-cols-12">
        <p className="type-label text-[color:var(--color-ink-muted)] md:col-span-3">{index}</p>
        <div className="md:col-span-9">
          <p className="font-[family-name:var(--font-display)] text-[clamp(2rem,4.6vw,4.6rem)] leading-[1.04] tracking-[-0.01em]">
            {tokens.map((tok, i) => {
              const img = /^\[(\d+)\]$/.exec(tok)
              const range: [number, number] = [i / total, (i + 1) / total]
              if (img) {
                const src = images[Number(img[1])]
                return src ? (
                  <Chip key={i} src={src} progress={scrollYProgress} range={range} reduced={!!reduced} />
                ) : null
              }
              return (
                <Word key={i} progress={scrollYProgress} range={range} reduced={!!reduced}>
                  {tok}
                </Word>
              )
            })}
          </p>
          {aside && <p className="type-aside mt-10 max-w-[38ch] text-[color:var(--color-ink-muted)]">{aside}</p>}
        </div>
      </div>
    </section>
  )
}

function Word({
  children,
  progress,
  range,
  reduced,
}: {
  children: string
  progress: MotionValue<number>
  range: [number, number]
  reduced: boolean
}) {
  const opacity = useTransform(progress, range, [0.14, 1])
  return (
    <>
      <m.span style={{ opacity: reduced ? 1 : opacity }}>{children}</m.span>{' '}
    </>
  )
}

function Chip({
  src,
  progress,
  range,
  reduced,
}: {
  src: string
  progress: MotionValue<number>
  range: [number, number]
  reduced: boolean
}) {
  const width = useTransform(progress, range, ['0em', '1.6em'])
  return (
    <>
      <m.span className="chip-img" style={{ width: reduced ? '1.6em' : width }} aria-hidden>
        <Image src={src} alt="" fill sizes="120px" className="object-cover" />
      </m.span>{' '}
    </>
  )
}
