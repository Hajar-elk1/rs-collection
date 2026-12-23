'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, animate, m } from 'motion/react'

const EASE = [0.76, 0, 0.24, 1] as const
const COUNT = 1.9 // seconds of countdown before the curtain lifts
const KEY = 'as-intro'

/** Extra seconds the hero should wait so its entrance plays after the intro. */
const IntroDelay = createContext(0)

function seen() {
  if (document.documentElement.classList.contains('intro-seen')) return true
  try {
    return !!sessionStorage.getItem(KEY) || matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return true
  }
}
export const useIntroDelay = () => useContext(IntroDelay)

/**
 * The opening leader, once per visit: the stills of the film flicker in a
 * small window while a counter runs to 100, then the whole sheet lifts
 * like a curtain onto the hero. A click skips it. Repeat visits in the
 * same session, and reduced-motion users, never see it: an inline script
 * marks <html> before first paint so there is no flash.
 */
export function Intro({
  brandName,
  frames,
  children,
}: {
  brandName: string
  frames: string[]
  children: React.ReactNode
}) {
  const [delay] = useState(() =>
    typeof document !== 'undefined' && !seen() ? COUNT + 0.45 : 0,
  )
  const [done, setDone] = useState(false)
  const [count, setCount] = useState(0)
  const [frame, setFrame] = useState(0)

  useEffect(() => {
    const html = document.documentElement
    if (seen()) {
      html.classList.add('intro-seen')
      html.classList.remove('intro-lock')
      setDone(true)
      return
    }
    html.classList.add('intro-lock')
    const counter = animate(0, 100, {
      duration: COUNT,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => setCount(Math.round(v)),
      onComplete: () => setDone(true),
    })
    const flicker = window.setInterval(() => setFrame((f) => (f + 1) % frames.length), 260)
    return () => {
      counter.stop()
      window.clearInterval(flicker)
    }
  }, [frames.length])

  useEffect(() => {
    if (!done) return
    try {
      sessionStorage.setItem(KEY, '1')
    } catch {}
    const t = window.setTimeout(() => {
      document.documentElement.classList.remove('intro-lock')
      document.documentElement.classList.add('intro-seen')
    }, 1000)
    return () => window.clearTimeout(t)
  }, [done])

  return (
    <IntroDelay.Provider value={delay}>
      <script
        // Runs before paint: decide whether the leader shows at all.
        dangerouslySetInnerHTML={{
          __html: `try{var h=document.documentElement;if(sessionStorage.getItem('${KEY}')||matchMedia('(prefers-reduced-motion: reduce)').matches)h.classList.add('intro-seen');else h.classList.add('intro-lock')}catch(e){}`,
        }}
      />
      <AnimatePresence>
        {!done && (
          <m.div
            key="intro"
            className="intro fixed inset-0 z-[95] cursor-pointer overflow-hidden bg-[color:var(--color-ink)] text-[color:var(--color-paper)]"
            initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 1, ease: EASE }}
            onClick={() => setDone(true)}
            aria-hidden
          >
            <div className="shell flex h-full flex-col justify-between py-5 md:py-7">
              <div className="flex items-start justify-between type-label opacity-70">
                <span>{brandName}</span>
                <span className="hidden sm:inline">Drop 01 — The film</span>
                <span>Click to skip</span>
              </div>

              {/* the film window */}
              <m.div
                className="relative mx-auto aspect-[4/5] w-[52vw] overflow-hidden sm:w-[30vw] md:w-[19vw]"
                initial={{ clipPath: 'inset(50% 50% 50% 50%)' }}
                animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                exit={{ scale: 1.15 }}
                transition={{ duration: 0.9, ease: EASE }}
              >
                {frames.map((src, i) => (
                  <Image
                    key={src}
                    src={src}
                    alt=""
                    fill
                    priority
                    sizes="30vw"
                    className="object-cover"
                    style={{ opacity: i === frame ? 1 : 0 }}
                  />
                ))}
                <span className="absolute left-2 top-2 type-label">
                  {String(frame + 1).padStart(2, '0')}
                </span>
              </m.div>

              <div className="flex items-end justify-between gap-4">
                <div className="type-label max-w-[22ch] opacity-70">
                  Limited runs. Released as drops. Gone for good.
                </div>
                <div className="type-mega leading-[0.8] tabular-nums text-[26vw] md:text-[15vw]">
                  {String(count).padStart(3, '0')}
                </div>
              </div>
            </div>
            {/* progress hairline */}
            <div className="absolute inset-x-0 bottom-0 h-[3px] bg-[color:var(--color-paper)]/15">
              <div
                className="h-full origin-left bg-[color:var(--color-accent-soft)]"
                style={{ transform: `scaleX(${count / 100})` }}
              />
            </div>
          </m.div>
        )}
      </AnimatePresence>
      {children}
    </IntroDelay.Provider>
  )
}
