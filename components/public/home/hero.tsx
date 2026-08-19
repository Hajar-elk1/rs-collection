'use client'

import Link from 'next/link'
import Image from 'next/image'
import { m, useReducedMotion } from 'motion/react'
import { ArrowDown } from 'lucide-react'
import { lineRise } from '@/components/motion/variants'

export interface HeroProps {
  brandName: string
  eyebrow?: string
  headline: string[]        // one array entry per rendered line
  description: string
  /** Drop Higgsfield exports here. See public/media/hero/README.txt */
  videoSrc?: string
  posterSrc: string
  mobilePosterSrc?: string
}

/**
 * Full-viewport opening. Video where the browser and connection allow,
 * a poster image otherwise — the poster is never a "loading" state, it is
 * a complete design on its own, because a large share of Instagram traffic
 * will never see the video finish buffering.
 */
export function Hero({
  brandName, eyebrow = 'New collection', headline, description,
  videoSrc, posterSrc, mobilePosterSrc,
}: HeroProps) {
  const reduced = useReducedMotion()

  return (
    <section className="relative h-[92svh] min-h-[540px] w-full overflow-hidden bg-[color:var(--color-ink)]">
      {/* Mobile poster: a separate crop, not the desktop image squeezed. */}
      <Image
        src={mobilePosterSrc ?? posterSrc}
        alt=""
        fill
        priority
        quality={80}
        sizes="100vw"
        className="object-cover md:hidden"
      />
      <Image
        src={posterSrc}
        alt=""
        fill
        priority
        quality={85}
        sizes="100vw"
        className="object-cover hidden md:block"
      />

      {/* Video only loads where motion is welcome. */}
      {videoSrc && !reduced && (
        <video
          className="absolute inset-0 h-full w-full object-cover hidden md:block"
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          poster={posterSrc}
        >
          <source src={videoSrc} type="video/mp4" />
        </video>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-black/35" />

      <div className="relative h-full shell flex flex-col justify-end pb-14 md:pb-20 text-[color:var(--color-paper)]">
        <m.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="type-label tracking-[0.3em]"
        >
          {brandName} — {eyebrow}
        </m.p>

        <h1 className="type-display-xl mt-6 max-w-[16ch]">
          {headline.map((line, index) => (
            <span key={line} className="block overflow-hidden">
              <m.span
                className="block"
                variants={reduced ? { hidden: { opacity: 0 }, show: { opacity: 1 } } : lineRise}
                initial="hidden"
                animate="show"
                transition={{ delay: 0.3 + index * 0.09 }}
              >
                {line}
              </m.span>
            </span>
          ))}
        </h1>

        <m.p
          initial={{ opacity: 0, y: reduced ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.7 }}
          className="type-body-l mt-7 max-w-[46ch] text-white/75"
        >
          {description}
        </m.p>

        <m.div
          initial={{ opacity: 0, y: reduced ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.78, duration: 0.7 }}
          className="mt-10 flex flex-col sm:flex-row gap-3"
        >
          <Link
            href="/collections"
            className="type-label inline-flex items-center justify-center px-8 py-4 bg-[color:var(--color-paper)] text-[color:var(--color-ink)] border border-[color:var(--color-paper)] hover:bg-transparent hover:text-[color:var(--color-paper)] transition-colors duration-300"
          >
            Explore collection
          </Link>
          <Link
            href="/collections?filter=new"
            className="type-label inline-flex items-center justify-center px-8 py-4 border border-white/40 hover:border-[color:var(--color-paper)] hover:bg-[color:var(--color-paper)] hover:text-[color:var(--color-ink)] transition-colors duration-300"
          >
            Shop new arrivals
          </Link>
        </m.div>
      </div>

      <m.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="absolute bottom-6 right-5 md:right-10 text-white/50 hidden sm:block"
        aria-hidden
      >
        <ArrowDown size={16} strokeWidth={1.25} />
      </m.div>
    </section>
  )
}
