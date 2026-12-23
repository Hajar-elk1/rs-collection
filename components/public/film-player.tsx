'use client'

import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { AnimatePresence, m } from 'motion/react'
import { X } from 'lucide-react'

/**
 * The campaign film, full screen. Any "Play the film" button on the page
 * opens the same player through context, so the video element exists once.
 */
const FilmContext = createContext<() => void>(() => {})

export function useOpenFilm() {
  return useContext(FilmContext)
}

export function FilmProvider({ src, poster, children }: { src: string; poster?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const openFilm = useCallback(() => setOpen(true), [])

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <FilmContext.Provider value={openFilm}>
      {children}
      <AnimatePresence>
        {open && (
          <m.div
            role="dialog"
            aria-modal="true"
            aria-label="Campaign film"
            className="fixed inset-0 z-[90] grid place-items-center bg-[color:var(--color-ink)]/95 p-4 md:p-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={() => setOpen(false)}
          >
            <m.video
              src={src}
              poster={poster}
              autoPlay
              loop
              muted
              playsInline
              controls
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="max-h-full w-full max-w-6xl bg-black"
            />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-4 top-4 md:right-8 md:top-8 inline-flex items-center gap-2 type-label text-[color:var(--color-paper)]"
            >
              Close <X size={16} strokeWidth={1.25} />
            </button>
          </m.div>
        )}
      </AnimatePresence>
    </FilmContext.Provider>
  )
}

/** A small round play button with a label beside it. */
export function PlayFilmButton({ label = 'Play the film', className = '', light = false }: { label?: string; className?: string; light?: boolean }) {
  const open = useOpenFilm()
  return (
    <button type="button" onClick={open} className={`group inline-flex items-center gap-3 ${className}`}>
      <span
        className={`grid h-10 w-10 place-items-center rounded-full border transition-colors duration-300 ${
          light
            ? 'border-white/60 group-hover:bg-[color:var(--color-paper)] group-hover:text-[color:var(--color-ink)]'
            : 'border-[color:var(--color-ink)] group-hover:bg-[color:var(--color-ink)] group-hover:text-[color:var(--color-paper)]'
        }`}
      >
        <svg width="10" height="12" viewBox="0 0 10 12" fill="currentColor" aria-hidden>
          <path d="M0 0l10 6-10 6z" />
        </svg>
      </span>
      <span className="type-aside text-lg">{label}</span>
    </button>
  )
}
