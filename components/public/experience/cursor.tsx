'use client'

import { useEffect, useState } from 'react'
import { m, useMotionValue, useSpring } from 'motion/react'

type Mode = 'dot' | 'link' | 'label'

/**
 * A soft follower for mouse users. It sits on top of the native cursor
 * (which stays visible, so nothing about clicking changes) and grows into
 * a labelled disc over anything marked data-cursor="View", "Play", etc.
 * Touch screens and reduced-motion users never mount it.
 */
export function Cursor() {
  const [enabled, setEnabled] = useState(false)
  const [mode, setMode] = useState<Mode>('dot')
  const [label, setLabel] = useState('')
  const [visible, setVisible] = useState(false)

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.6 })
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.6 })

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduced) return
    setEnabled(true)

    const move = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      setVisible(true)
    }
    const over = (e: PointerEvent) => {
      const t = e.target as Element | null
      const labelled = t?.closest<HTMLElement>('[data-cursor]')
      if (labelled) {
        setMode('label')
        setLabel(labelled.dataset.cursor ?? '')
        return
      }
      setMode(t?.closest('a, button, [role="button"], label, input, select, textarea') ? 'link' : 'dot')
    }
    const leave = () => setVisible(false)

    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerover', over, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', over)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [x, y])

  if (!enabled) return null

  const scale = mode === 'label' ? 1 : mode === 'link' ? 0.42 : 0.12

  return (
    <m.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[100]"
      style={{ x: sx, y: sy }}
    >
      <m.div
        className={`-ml-12 -mt-12 grid h-24 w-24 place-items-center rounded-full ${
          mode === 'label' ? '' : 'mix-blend-difference'
        }`}
        animate={{
          scale: visible ? scale : 0,
          backgroundColor: mode === 'label' ? 'rgba(110,36,32,0.92)' : mode === 'link' ? 'rgba(244,237,224,0)' : 'rgba(244,237,224,1)',
          borderWidth: mode === 'link' ? 2.5 : 0,
        }}
        style={{ borderColor: 'rgba(244,237,224,1)', borderStyle: 'solid' }}
        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
      >
        <m.span
          className="type-label text-[color:var(--color-paper)]"
          animate={{ opacity: mode === 'label' ? 1 : 0 }}
          transition={{ duration: 0.2 }}
        >
          {label}
        </m.span>
      </m.div>
    </m.div>
  )
}
