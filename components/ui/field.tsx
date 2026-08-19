'use client'

import { forwardRef, useId } from 'react'
import { cn } from '@/lib/cn'

interface FieldWrapperProps {
  label: string
  error?: string
  hint?: string
  required?: boolean
  children: (props: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => React.ReactNode
}

export function Field({ label, error, hint, required, children }: FieldWrapperProps) {
  const id = useId()
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined

  return (
    <div className="w-full">
      <label htmlFor={id} className="type-label text-[color:var(--color-ink-muted)] block mb-2">
        {label}
        {required && <span aria-hidden className="ml-1 text-[color:var(--color-accent)]">*</span>}
      </label>

      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy })}

      {hint && !error && (
        <p id={`${id}-hint`} className="type-caption mt-2 text-[color:var(--color-ink-faint)]">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="type-caption mt-2 text-[color:var(--color-accent)]">
          {error}
        </p>
      )}
    </div>
  )
}

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...props }, ref) {
    return <input ref={ref} className={cn('field', className)} {...props} />
  },
)

export const Textarea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, ...props }, ref) {
    return <textarea ref={ref} rows={3} className={cn('field resize-none', className)} {...props} />
  },
)

export const Select = forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className, children, ...props }, ref) {
    return (
      <select ref={ref} className={cn('field cursor-pointer', className)} {...props}>
        {children}
      </select>
    )
  },
)
