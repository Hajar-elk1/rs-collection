'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'

/**
 * Inertia scrolling on desktop wheels and trackpads. Touch keeps the
 * native scroll (Lenis leaves it alone by default), and anyone who asks
 * the OS for reduced motion gets the browser's own scroll.
 *
 * Elements marked data-lenis-prevent (the film player, horizontal strips)
 * scroll natively.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ autoRaf: true, lerp: 0.09, wheelMultiplier: 1, anchors: true })
    document.documentElement.classList.add('lenis-on')

    // Anything that locks the page (the film player, the opening leader)
    // pauses the inertia too, or Lenis would keep scrolling underneath.
    const html = document.documentElement
    const sync = () => {
      if (document.body.style.overflow === 'hidden' || html.classList.contains('intro-lock')) lenis.stop()
      else lenis.start()
    }
    sync()
    const obs = new MutationObserver(sync)
    obs.observe(document.body, { attributes: true, attributeFilter: ['style'] })
    obs.observe(html, { attributes: true, attributeFilter: ['class'] })

    return () => {
      obs.disconnect()
      lenis.destroy()
      document.documentElement.classList.remove('lenis-on')
    }
  }, [])
  return null
}
