'use client'

import { useEffect, useRef } from 'react'
import { AnimatePresence, m } from 'motion/react'

interface ConfirmDialogProps {
  open: boolean
  title: string
  description?: string
  confirmLabel?: string
  destructive?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open, title, description, confirmLabel = 'Confirm', destructive, onConfirm, onCancel,
}: ConfirmDialogProps) {
  const confirmRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    confirmRef.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onCancel])

  return (
    <AnimatePresence>
      {open && (
        <m.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 px-6"
          onClick={onCancel}
        >
          <m.div
            role="dialog" aria-modal="true" aria-label={title}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="bg-[color:var(--color-paper)] w-full max-w-sm p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="type-heading">{title}</h2>
            {description && (
              <p className="mt-3 type-caption text-[color:var(--color-ink-muted)]">{description}</p>
            )}
            <div className="mt-8 flex gap-3">
              <button
                ref={confirmRef}
                onClick={onConfirm}
                className="btn-solid type-label flex-1 py-3"
                style={destructive ? { backgroundColor: 'var(--color-accent)', borderColor: 'var(--color-accent)' } : undefined}
              >
                {confirmLabel}
              </button>
              <button onClick={onCancel} className="btn-outline type-label flex-1 py-3">
                Cancel
              </button>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  )
}
