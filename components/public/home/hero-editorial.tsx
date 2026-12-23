'use client'

import Image from 'next/image'
import Link from 'next/link'
import { m, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { FitWordmark } from '@/components/public/fit-wordmark'
import { PlayFilmButton, useOpenFilm } from '@/components/public/film-player'
import { useIntroDelay } from '@/components/public/experience/intro'

const EASE = [0.16, 1, 0.3, 1] as const

/**
 * Opening spread: the name edge to edge, then three columns. The film on
 * the left, the statement in the middle, the campaign still on the right.
 * On phones the film is replaced by its poster to save data.
 */
export function HeroEditorial({
  brandName,
  headline,
  description,
  eyebrow,
  videoSrc,
  posterSrc,
  stillSrc,
}: {
  brandName: string
  headline: string
  description: string
  eyebrow: string
  videoSrc: string
  posterSrc: string
  stillSrc: string
}) {
  const reduced = useReducedMotion()
  const d = useIntroDelay()
  const openFilm = useOpenFilm()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const leftY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -60])
  const rightY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -110])

  const rise = (delay: number) => ({
    initial: reduced ? { opacity: 0 } : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, ease: EASE, delay: delay + d },
  })

  // panels open like a curtain from the centre line
  const panel = (delay: number) => ({
    initial: reduced ? { opacity: 0 } : { clipPath: 'inset(50% 0 50% 0)' },
    animate: reduced ? { opacity: 1 } : { clipPath: 'inset(0% 0 0% 0)' },
    transition: { duration: 1.3, ease: EASE, delay: delay + d },
  })

  return (
    <section ref={ref} className="shell pb-6 md:pb-10">
      <FitWordmark text={brandName} as="h1" animate delay={0.1 + d} className="pt-2 md:pt-3" />

      <div className="mt-4 grid grid-cols-2 gap-3 md:mt-6 md:grid-cols-12 md:gap-5 md:h-[max(480px,calc(100svh-5rem-13.5vw))]">
        {/* the film */}
        <m.div style={{ y: leftY }} className="relative order-2 md:order-1 md:col-span-4 h-[62vw] md:h-full">
          <m.button
            type="button"
            onClick={openFilm}
            aria-label="Play the campaign film"
            data-cursor="Play"
            {...panel(0.55)}
            className="group frame absolute inset-0 block text-left"
          >
            <Image src={posterSrc} alt="" fill priority sizes="(max-width: 768px) 50vw, 33vw" className="object-cover md:hidden" />
            {!reduced ? (
              <video
                className="absolute inset-0 hidden h-full w-full object-cover md:block transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.03]"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster={posterSrc}
              >
                <source src={videoSrc} type="video/mp4" />
              </video>
            ) : (
              <Image src={posterSrc} alt="" fill sizes="33vw" className="hidden object-cover md:block" />
            )}
            <span className="absolute left-3 top-3 md:left-4 md:top-4 type-label bg-[color:var(--color-paper)] px-2.5 py-1.5">
              The film
            </span>
            <span className="absolute bottom-3 left-3 md:bottom-4 md:left-4 grid h-11 w-11 place-items-center rounded-full bg-[color:var(--color-paper)]/90 text-[color:var(--color-ink)] transition-transform duration-500 group-hover:scale-110">
              <svg width="10" height="12" viewBox="0 0 10 12" fill="currentColor" aria-hidden>
                <path d="M0 0l10 6-10 6z" />
              </svg>
            </span>
          </m.button>
        </m.div>

        {/* the statement */}
        <div className="order-1 col-span-2 flex flex-col items-center justify-center py-8 text-center md:order-2 md:col-span-4 md:py-0">
          <m.p {...rise(0.6)} className="type-label text-[color:var(--color-ink-muted)]">
            {eyebrow}
          </m.p>
          <m.span
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.75 + d }}
            className="my-5 block h-10 w-px origin-top bg-[color:var(--color-ink)] md:my-7 md:h-16"
          />
          <h2 className="type-shout max-w-[9ch]">
            {headline.split(' ').map((w, i) => (
              <span key={i} className="inline-block overflow-hidden pb-[0.04em] align-bottom">
                <m.span
                  className="inline-block"
                  initial={reduced ? { opacity: 0 } : { y: '105%' }}
                  animate={reduced ? { opacity: 1 } : { y: 0 }}
                  transition={{ duration: 1, ease: EASE, delay: 0.85 + d + i * 0.08 }}
                >
                  {w}&nbsp;
                </m.span>
              </span>
            ))}
          </h2>
          <m.p {...rise(1.2)} className="mt-6 max-w-[34ch] text-[color:var(--color-ink-muted)]">
            {description}
          </m.p>
          <m.div {...rise(1.35)} className="mt-8 flex flex-col items-center gap-5">
            <Link href="/collections" className="btn-solid type-label group">
              Explore the collection
              <ArrowRight size={14} strokeWidth={1.5} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <PlayFilmButton className="md:hidden" />
          </m.div>
        </div>

        {/* the still */}
        <m.div style={{ y: rightY }} className="relative order-3 md:col-span-4 h-[62vw] md:h-full">
          <m.div {...panel(0.7)} className="frame absolute inset-0">
            <Image src={stillSrc} alt={`${brandName}, the campaign`} fill priority sizes="(max-width: 768px) 50vw, 33vw" className="object-cover object-[50%_30%]" />
            <span className="absolute right-3 top-3 md:right-4 md:top-4 type-label bg-[color:var(--color-paper)] px-2.5 py-1.5">
              Drop 01
            </span>
          </m.div>
        </m.div>
      </div>
    </section>
  )
}
