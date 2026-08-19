'use client'

import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/cn'

export function SizeSelector({
  sizes, value, onChange, disabledSizes = [],
}: {
  sizes: string[]
  value: string | null
  onChange: (size: string) => void
  disabledSizes?: string[]
}) {
  return (
    <fieldset>
      <legend className="type-label text-[color:var(--color-ink-muted)]">Size</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {sizes.map((size) => {
          const disabled = disabledSizes.includes(size)
          return (
            <button
              key={size}
              type="button"
              disabled={disabled}
              aria-pressed={value === size}
              onClick={() => onChange(size)}
              className={cn(
                'type-label min-w-[3.25rem] px-4 py-3 border transition-colors duration-300',
                value === size
                  ? 'bg-[color:var(--color-ink)] text-[color:var(--color-paper)] border-[color:var(--color-ink)]'
                  : 'border-[color:var(--color-line)] hover:border-[color:var(--color-ink)]',
                disabled && 'opacity-30 cursor-not-allowed line-through hover:border-[color:var(--color-line)]',
              )}
            >
              {size}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

export function ColorSelector({
  colors, value, onChange,
}: {
  colors: { name: string; hex: string | null }[]
  value: string | null
  onChange: (color: string) => void
}) {
  return (
    <fieldset>
      <legend className="type-label text-[color:var(--color-ink-muted)]">
        Colour{value && <span className="ml-2 text-[color:var(--color-ink)]">{value}</span>}
      </legend>
      <div className="mt-3 flex flex-wrap gap-3">
        {colors.map((color) => (
          <button
            key={color.name}
            type="button"
            aria-pressed={value === color.name}
            aria-label={color.name}
            title={color.name}
            onClick={() => onChange(color.name)}
            className={cn(
              'h-8 w-8 border transition-all duration-300',
              value === color.name
                ? 'border-[color:var(--color-ink)] ring-1 ring-[color:var(--color-ink)] ring-offset-2 ring-offset-[color:var(--color-paper)]'
                : 'border-[color:var(--color-line)] hover:border-[color:var(--color-ink-faint)]',
            )}
            style={{ backgroundColor: color.hex ?? 'var(--color-paper-alt)' }}
          />
        ))}
      </div>
    </fieldset>
  )
}

export function QuantitySelector({
  value, onChange, max = 20,
}: {
  value: number
  onChange: (quantity: number) => void
  max?: number
}) {
  return (
    <div>
      <p className="type-label text-[color:var(--color-ink-muted)]">Quantity</p>
      <div className="mt-3 inline-flex items-center border border-[color:var(--color-line)]">
        <button
          type="button"
          onClick={() => onChange(Math.max(1, value - 1))}
          disabled={value <= 1}
          aria-label="Decrease quantity"
          className="p-3.5 disabled:opacity-30 hover:bg-[color:var(--color-paper-alt)] transition-colors"
        >
          <Minus size={13} strokeWidth={1.5} />
        </button>
        <span className="type-label w-11 text-center tabular-nums" aria-live="polite">
          {value}
        </span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label="Increase quantity"
          className="p-3.5 disabled:opacity-30 hover:bg-[color:var(--color-paper-alt)] transition-colors"
        >
          <Plus size={13} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  )
}
