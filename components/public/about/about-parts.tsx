'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRef, useState } from 'react'
import { m, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'

const EASE = [0.16, 1, 0.3, 1] as const

/* ---------------------------------------------------------------- hero */

/** One line of type that rises out of its own mask. */
function Rise({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduced = useReducedMotion()
  return (
    <span className="block overflow-hidden pb-[0.06em]">
      <m.span
        className={`block ${className}`}
        initial={reduced ? false : { y: '105%' }}
        animate={{ y: '0%' }}
        transition={{ duration: 1.1, delay, ease: EASE }}
      >
        {children}
      </m.span>
    </span>
  )
}

export function AboutHero({ facts }: { facts: [string, string][] }) {
  return (
    <section className="shell pt-10 md:pt-16">
      <div className="flex items-center justify-between border-b border-[color:var(--color-ink)]/15 pb-4">
        <span className="type-label text-[color:var(--color-ink-muted)]">( About ) — The house</span>
        <span className="type-label text-[color:var(--color-ink-muted)]">Est. on Instagram</span>
      </div>

      <h1 className="mt-10 md:mt-14">
        <Rise className="type-mega text-[clamp(3.6rem,15vw,16rem)] leading-[0.86]">Small runs,</Rise>
        <Rise delay={0.12} className="font-[family-name:var(--font-display)] text-[clamp(3rem,10vw,10.5rem)] italic leading-[0.95] tracking-[-0.02em] text-[color:var(--color-accent)]">
          made properly.
        </Rise>
      </h1>

      <m.dl
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.45, ease: EASE }}
        className="mt-12 grid grid-cols-2 border-t border-[color:var(--color-ink)]/15 md:mt-16 md:grid-cols-4"
      >
        {facts.map(([k, v], i) => (
          <div
            key={k}
            className={`py-5 pr-4 md:py-6 ${i % 2 ? 'pl-4 md:pl-6' : ''} ${i > 0 ? 'md:border-l md:border-[color:var(--color-ink)]/15' : ''} ${i === 2 ? 'md:pl-6' : ''}`}
          >
            <dt className="type-label text-[color:var(--color-ink-faint)]">{k}</dt>
            <dd className="mt-2 font-[family-name:var(--font-display)] text-2xl md:text-3xl">{v}</dd>
          </div>
        ))}
      </m.dl>
    </section>
  )
}

/* ------------------------------------------------------ the wide image */

/** A full-width photograph that opens like a shutter and drifts as you scroll. */
export function OpeningImage({ src, caption }: { src: string; caption: string }) {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 1], [reduced ? 1 : 1.22, 1])
  const y = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : -60, reduced ? 0 : 60])
  const inset = useTransform(scrollYProgress, [0, 0.35], [reduced ? '0%' : '9%', '0%'])
  const clip = useTransform(inset, (v) => `inset(0 ${v} 0 ${v})`)

  return (
    <section ref={ref} className="mt-14 md:mt-20">
      <m.div style={{ clipPath: clip }} className="relative h-[70svh] min-h-[380px] overflow-hidden md:h-[96svh]">
        <m.div style={{ scale, y }} className="absolute inset-0">
          <Image src={src} alt="" fill priority sizes="100vw" className="object-cover" />
        </m.div>
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent" />
        <p className="type-aside absolute bottom-6 left-5 max-w-[28ch] text-xl leading-snug text-[color:var(--color-paper)] md:bottom-10 md:left-10 md:text-2xl">
          {caption}
        </p>
      </m.div>
    </section>
  )
}

/* ------------------------------------------------------------ the rules */

export type Rule = { title: string; text: string; image: string }

/**
 * The house rules on ink. On wide screens a photograph sits beside the list
 * and changes to match whichever rule you are reading or pointing at.
 */
export function Rules({ rules }: { rules: Rule[] }) {
  const [active, setActive] = useState(0)

  return (
    <section className="bg-[color:var(--color-ink)] text-[color:var(--color-paper)]">
      <div className="shell section-y">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 className="type-shout leading-[0.9]">
            Three rules
            <br />
            <span className="font-[family-name:var(--font-display)] normal-case italic tracking-[-0.02em] text-[color:var(--color-rose)]">we don&apos;t break.</span>
          </h2>
          <p className="type-label text-[color:var(--color-paper)]/50">( How the house works )</p>
        </div>

        <div className="mt-14 grid gap-10 md:mt-20 md:grid-cols-12 md:gap-12">
          <ol className="md:col-span-7">
            {rules.map((r, i) => (
              <m.li
                key={r.title}
                onMouseEnter={() => setActive(i)}
                onViewportEnter={() => setActive(i)}
                viewport={{ margin: '-45% 0px -45% 0px' }}
                className="group grid cursor-default grid-cols-[3.5rem_1fr] gap-4 border-t border-[color:var(--color-paper)]/15 py-8 md:grid-cols-[6rem_1fr] md:py-11"
              >
                <span
                  className={`font-[family-name:var(--font-display)] text-4xl leading-none transition-colors duration-500 md:text-6xl ${
                    active === i ? 'text-[color:var(--color-accent-soft)]' : 'text-[color:var(--color-paper)]/25'
                  }`}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3
                    className={`type-shout-s transition-colors duration-500 ${active === i ? 'text-[color:var(--color-paper)]' : 'text-[color:var(--color-paper)]/55'}`}
                  >
                    {r.title}
                  </h3>
                  <p className="mt-4 max-w-[46ch] leading-relaxed text-[color:var(--color-paper)]/65">{r.text}</p>
                  {/* phones: the picture sits inside the rule */}
                  <div className="relative mt-6 aspect-[4/3] overflow-hidden md:hidden">
                    <Image src={r.image} alt="" fill sizes="100vw" className="object-cover" />
                  </div>
                </div>
              </m.li>
            ))}
          </ol>

          <div className="hidden md:col-span-5 md:block">
            <div className="sticky top-28 aspect-[4/5] overflow-hidden">
              {rules.map((r, i) => (
                <m.div
                  key={r.image}
                  className="absolute inset-0"
                  initial={false}
                  animate={{ opacity: active === i ? 1 : 0, scale: active === i ? 1 : 1.08 }}
                  transition={{ duration: 0.9, ease: EASE }}
                >
                  <Image src={r.image} alt="" fill sizes="40vw" className="object-cover" />
                </m.div>
              ))}
              <span className="type-label absolute left-4 top-4 bg-[color:var(--color-paper)] px-2.5 py-1 text-[color:var(--color-ink)]">
                {String(active + 1).padStart(2, '0')} / {String(rules.length).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------- the studio */

function Drift({ src, speed, progress, className }: { src: string; speed: number; progress: MotionValue<number>; className: string }) {
  const reduced = useReducedMotion()
  const y = useTransform(progress, [0, 1], [reduced ? 0 : 80 * speed, reduced ? 0 : -80 * speed])
  return (
    <m.div style={{ y }} className={`relative overflow-hidden ${className}`}>
      <Image src={src} alt="" fill sizes="(max-width: 768px) 50vw, 33vw" className="object-cover" />
    </m.div>
  )
}

/** Three photographs at three speeds, so the strip has depth as it passes. */
export function Studio({ images, caption }: { images: [string, string, string]; caption: string }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })

  return (
    <section ref={ref} className="shell section-y overflow-hidden">
      <div className="grid grid-cols-12 items-start gap-3 md:gap-6">
        <Drift src={images[0]} speed={0.6} progress={scrollYProgress} className="col-span-5 mt-16 aspect-[3/4] md:col-span-3 md:mt-32" />
        <Drift src={images[1]} speed={-0.4} progress={scrollYProgress} className="col-span-7 aspect-[4/5] md:col-span-5" />
        <div className="col-span-12 md:col-span-4 md:pt-10">
          <Drift src={images[2]} speed={1} progress={scrollYProgress} className="hidden aspect-[3/4] md:block" />
          <p className="type-aside mt-6 max-w-[30ch] text-xl leading-snug text-[color:var(--color-ink-muted)]">{caption}</p>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------- the end */

export function AboutClose({ whatsapp }: { whatsapp?: string }) {
  return (
    <section className="shell pb-24 md:pb-32">
      <div className="border-t border-[color:var(--color-ink)] pt-10 md:pt-14">
        <p className="type-label text-[color:var(--color-ink-muted)]">( While it lasts )</p>
        <Link
          href="/collections"
          data-cursor="View"
          className="group mt-6 flex items-end justify-between gap-6"
        >
          <span className="type-mega text-[clamp(3rem,11.5vw,12rem)] leading-[0.86] transition-colors duration-500 group-hover:text-[color:var(--color-accent)]">
            See what&apos;s
            <br />
            still here.
          </span>
          <span className="mb-3 grid h-16 w-16 shrink-0 place-items-center rounded-full border border-[color:var(--color-ink)] text-2xl transition-all duration-500 group-hover:-rotate-45 group-hover:bg-[color:var(--color-ink)] group-hover:text-[color:var(--color-paper)] md:h-24 md:w-24 md:text-3xl">
            →
          </span>
        </Link>
        {whatsapp && (
          <p className="mt-10 text-[color:var(--color-ink-muted)]">
            Or ask us anything first —{' '}
            <a href={whatsapp} target="_blank" rel="noreferrer" className="text-[color:var(--color-ink)] underline decoration-[color:var(--color-accent)] underline-offset-4 hover:text-[color:var(--color-accent)]">
              message us on WhatsApp ↗
            </a>
          </p>
        )}
      </div>
    </section>
  )
}
