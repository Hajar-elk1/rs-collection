'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  m,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { PlayFilmButton, useOpenFilm } from '@/components/public/film-player'

export type Look = { src: string; caption: string }

// size and resting height of each frame, so the strip reads like a contact
// sheet laid out by hand rather than a carousel
const LAYOUT = [
  { h: 'md:h-[64vh]', self: 'md:self-start md:mt-[3vh]' },
  { h: 'md:h-[48vh]', self: 'md:self-end md:mb-[6vh]' },
  { h: 'md:h-[72vh]', self: 'md:self-center' },
  { h: 'md:h-[52vh]', self: 'md:self-start md:mt-[10vh]' },
  { h: 'md:h-[62vh]', self: 'md:self-end' },
  { h: 'md:h-[56vh]', self: 'md:self-center' },
]

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * The lookbook. On desktop the section pins and the vertical scroll drives
 * the strip sideways; every frame also pans inside its own window, so the
 * pictures move at two speeds and read as depth. On phones it is a plain
 * swipe strip, which is what thumbs expect.
 */
export function Lookbook({ index, looks }: { index: string; looks: Look[] }) {
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const openFilm = useOpenFilm()
  const [distance, setDistance] = useState(0)
  const [pinned, setPinned] = useState(false)
  const [current, setCurrent] = useState(1)

  useIsoLayoutEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const measure = () => {
      const on = mq.matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      setPinned(on)
      if (track.current) setDistance(Math.max(0, track.current.scrollWidth - window.innerWidth))
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (track.current) ro.observe(track.current)
    mq.addEventListener('change', measure)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      mq.removeEventListener('change', measure)
      window.removeEventListener('resize', measure)
    }
  }, [])

  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 })
  const x = useTransform(smooth, [0, 1], [0, -distance])
  const bar = useTransform(smooth, [0, 1], [0, 1])

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setCurrent(Math.min(looks.length, Math.max(1, Math.round(v * (looks.length + 1)))))
  })

  return (
    <section
      ref={section}
      className="relative bg-[color:var(--color-paper-alt)]"
      style={pinned ? { height: `calc(100vh + ${distance}px)` } : undefined}
    >
      <div className={pinned ? 'sticky top-0 h-screen overflow-hidden' : 'py-16'}>
        <m.div
          ref={track}
          style={pinned ? { x } : undefined}
          className={`flex h-full items-stretch gap-4 md:gap-[3vw] ${
            pinned ? 'w-max px-[4vw] py-[8vh]' : 'no-scrollbar snap-x snap-mandatory overflow-x-auto px-5'
          }`}
        >
          {/* lead panel */}
          <div className="flex w-[78vw] shrink-0 snap-start flex-col justify-between sm:w-[52vw] md:w-[34vw]">
            <p className="type-label text-[color:var(--color-ink-muted)]">{index}</p>
            <div className="my-10 md:my-0">
              <h2 className="type-mega text-[24vw] leading-[0.8] md:text-[10.5vw]">
                Look
                <br />
                <span className="text-[color:var(--color-accent)]">book</span>
              </h2>
              <p className="type-aside mt-6 max-w-[26ch] text-xl text-[color:var(--color-ink-muted)] md:text-2xl">
                Drop 01, frame by frame. Keep scrolling.
              </p>
            </div>
            <div className="flex items-center gap-6">
              <PlayFilmButton />
              {pinned && (
                <svg width="64" height="14" viewBox="0 0 64 14" fill="none" aria-hidden className="text-[color:var(--color-ink)]">
                  <path d="M0 7h62m0 0l-6-6m6 6l-6 6" stroke="currentColor" strokeWidth="1.2" />
                </svg>
              )}
            </div>
          </div>

          {looks.map((look, i) => {
            const l = LAYOUT[i % LAYOUT.length] ?? LAYOUT[0]!
            return (
              <figure
                key={look.src + i}
                className={`group relative flex shrink-0 snap-start flex-col ${l.self}`}
              >
                <button
                  type="button"
                  onClick={openFilm}
                  data-cursor="Play"
                  aria-label={`Play the film — ${look.caption}`}
                  className={`frame relative block aspect-[4/5] h-[96vw] max-h-[70svh] sm:h-[70vw] ${l.h} md:max-h-none`}
                >
                  <Pan progress={smooth} i={i} n={looks.length} active={pinned && !reduced}>
                    <Image
                      src={look.src}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 80vw, 40vw"
                      className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]"
                    />
                  </Pan>
                </button>
                <figcaption className="mt-3 flex items-baseline justify-between gap-6">
                  <span className="type-label">{String(i + 1).padStart(2, '0')}</span>
                  <span className="type-aside text-lg">{look.caption}</span>
                </figcaption>
              </figure>
            )
          })}

          {/* closing panel */}
          <div className="flex w-[78vw] shrink-0 snap-start flex-col justify-center sm:w-[52vw] md:w-[38vw] md:pr-[4vw]">
            <p className="type-mega text-[18vw] leading-[0.82] md:text-[8vw]">
              That was
              <br />
              Drop 01<span className="text-[color:var(--color-accent)]">.</span>
            </p>
            <p className="mt-6 max-w-[34ch] text-[color:var(--color-ink-muted)]">
              Eight looks from the house. The pieces in them are made once, so see what is still here.
            </p>
            <Link href="/collections" className="btn-solid type-label group mt-8 self-start">
              Explore the collection
              <ArrowRight size={14} strokeWidth={1.5} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </m.div>

        {pinned && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 shell flex items-center gap-5 pb-5">
            <span className="type-label tabular-nums">
              {String(current).padStart(2, '0')} / {String(looks.length).padStart(2, '0')}
            </span>
            <span className="relative h-px flex-1 bg-[color:var(--color-ink)]/15">
              <m.span
                className="absolute inset-0 origin-left bg-[color:var(--color-ink)]"
                style={{ scaleX: bar }}
              />
            </span>
            <span className="type-label">Scroll</span>
          </div>
        )}
      </div>
    </section>
  )
}

/** Pans a picture inside its frame, against the strip's own movement. */
function Pan({
  progress,
  i,
  n,
  active,
  children,
}: {
  progress: MotionValue<number>
  i: number
  n: number
  active: boolean
  children: React.ReactNode
}) {
  // centre of this frame's pass across the screen, as a fraction of the scroll
  const mid = (i + 1) / (n + 1)
  const x = useTransform(progress, [mid - 0.5, mid + 0.5], ['9%', '-9%'])
  return (
    <m.div className="absolute top-0 left-[-10%] h-full w-[120%]" style={active ? { x } : undefined}>
      {children}
    </m.div>
  )
}
