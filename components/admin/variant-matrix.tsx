'use client'

import { useState } from 'react'
import { Trash2, Plus } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface VariantDraft {
  id?: string
  size: string
  color: string
  colorHex: string
  sku: string
  stock: number
  priceDeltaCents: number
  isActive: boolean
}

/**
 * Variants are the source of truth for stock, but building them one row at a
 * time is tedious. So: pick sizes, pick colours, generate the matrix, then
 * edit stock per row. Existing rows keep their stock when you regenerate.
 */
export function VariantMatrix({
  variants, onChange, sizeOrder, colorOrder, onOrderChange,
}: {
  variants: VariantDraft[]
  onChange: (variants: VariantDraft[]) => void
  sizeOrder: string[]
  colorOrder: string[]
  onOrderChange: (sizes: string[], colors: string[]) => void
}) {
  const [sizeInput, setSizeInput] = useState('')
  const [colorInput, setColorInput] = useState('')

  function addSize() {
    const value = sizeInput.trim().toUpperCase()
    if (!value || sizeOrder.includes(value)) return
    onOrderChange([...sizeOrder, value], colorOrder)
    setSizeInput('')
  }

  function addColor() {
    const value = colorInput.trim()
    if (!value || colorOrder.some((c) => c.toLowerCase() === value.toLowerCase())) return
    onOrderChange(sizeOrder, [...colorOrder, value])
    setColorInput('')
  }

  function generate() {
    const existing = new Map(variants.map((v) => [`${v.color}::${v.size}`, v]))
    const next: VariantDraft[] = []

    for (const color of colorOrder) {
      for (const size of sizeOrder) {
        const key = `${color}::${size}`
        next.push(
          existing.get(key) ?? {
            size, color,
            colorHex: '', sku: '', stock: 0, priceDeltaCents: 0, isActive: true,
          },
        )
      }
    }
    onChange(next)
  }

  function update(index: number, patch: Partial<VariantDraft>) {
    onChange(variants.map((v, i) => (i === index ? { ...v, ...patch } : v)))
  }

  function remove(index: number) {
    onChange(variants.filter((_, i) => i !== index))
  }

  const totalStock = variants.filter((v) => v.isActive).reduce((sum, v) => sum + v.stock, 0)

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 gap-5">
        <TokenInput
          label="Sizes"
          value={sizeInput}
          onValueChange={setSizeInput}
          onAdd={addSize}
          tokens={sizeOrder}
          onRemove={(token) => onOrderChange(sizeOrder.filter((s) => s !== token), colorOrder)}
          placeholder="S, M, L, XL"
        />
        <TokenInput
          label="Colours"
          value={colorInput}
          onValueChange={setColorInput}
          onAdd={addColor}
          tokens={colorOrder}
          onRemove={(token) => onOrderChange(sizeOrder, colorOrder.filter((c) => c !== token))}
          placeholder="Black, Bone"
        />
      </div>

      <button
        type="button"
        onClick={generate}
        disabled={!sizeOrder.length || !colorOrder.length}
        className="btn-outline type-label px-5 py-3"
      >
        <Plus size={13} strokeWidth={1.5} aria-hidden />
        Build {sizeOrder.length * colorOrder.length || ''} variants
      </button>

      {variants.length > 0 && (
        <>
          <div className="overflow-x-auto border border-[color:var(--color-line)]">
            <table className="w-full text-sm min-w-[560px]">
              <thead>
                <tr className="border-b border-[color:var(--color-line)]">
                  <th className="type-label text-left px-3 py-2.5 text-[color:var(--color-ink-faint)]">Colour</th>
                  <th className="type-label text-left px-3 py-2.5 text-[color:var(--color-ink-faint)]">Size</th>
                  <th className="type-label text-left px-3 py-2.5 text-[color:var(--color-ink-faint)]">Hex</th>
                  <th className="type-label text-left px-3 py-2.5 text-[color:var(--color-ink-faint)]">Stock</th>
                  <th className="type-label text-left px-3 py-2.5 text-[color:var(--color-ink-faint)]">Active</th>
                  <th className="w-10" />
                </tr>
              </thead>
              <tbody>
                {variants.map((variant, index) => (
                  <tr
                    key={`${variant.color}-${variant.size}-${index}`}
                    className={cn(
                      'border-b border-[color:var(--color-line)] last:border-0',
                      !variant.isActive && 'opacity-45',
                    )}
                  >
                    <td className="px-3 py-2">{variant.color}</td>
                    <td className="px-3 py-2 tabular-nums">{variant.size}</td>
                    <td className="px-3 py-2">
                      <input
                        type="color"
                        value={variant.colorHex || '#111111'}
                        onChange={(e) => {
                          // Apply the swatch to every row of this colour —
                          // a colour has one hex, not one per size.
                          const hex = e.target.value
                          onChange(
                            variants.map((v) =>
                              v.color === variant.color ? { ...v, colorHex: hex } : v,
                            ),
                          )
                        }}
                        className="h-7 w-10 cursor-pointer border border-[color:var(--color-line)] bg-transparent"
                        aria-label={`Colour swatch for ${variant.color}`}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        min={0}
                        value={variant.stock}
                        onChange={(e) => update(index, { stock: Math.max(0, Number(e.target.value)) })}
                        className="field w-20 py-1 tabular-nums"
                        aria-label={`Stock for ${variant.color} ${variant.size}`}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="checkbox"
                        checked={variant.isActive}
                        onChange={(e) => update(index, { isActive: e.target.checked })}
                        className="h-4 w-4 accent-[color:var(--color-ink)]"
                        aria-label={`${variant.color} ${variant.size} active`}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        aria-label={`Remove ${variant.color} ${variant.size}`}
                        className="text-[color:var(--color-ink-faint)] hover:text-[color:var(--color-accent)] transition-colors"
                      >
                        <Trash2 size={14} strokeWidth={1.5} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="type-caption text-[color:var(--color-ink-faint)]">
            {variants.length} variants · {totalStock} units in stock
          </p>
        </>
      )}
    </div>
  )
}

function TokenInput({
  label, value, onValueChange, onAdd, tokens, onRemove, placeholder,
}: {
  label: string
  value: string
  onValueChange: (value: string) => void
  onAdd: () => void
  tokens: string[]
  onRemove: (token: string) => void
  placeholder: string
}) {
  return (
    <div>
      <p className="type-label text-[color:var(--color-ink-muted)] mb-2">{label}</p>
      <div className="flex gap-2">
        <input
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); onAdd() }
          }}
          placeholder={placeholder}
          className="field flex-1"
          aria-label={`Add ${label.toLowerCase()}`}
        />
        <button type="button" onClick={onAdd} className="btn-outline type-label px-4 py-2">
          Add
        </button>
      </div>

      {tokens.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {tokens.map((token) => (
            <button
              key={token}
              type="button"
              onClick={() => onRemove(token)}
              className="type-label px-2.5 py-1.5 border border-[color:var(--color-line)] hover:border-[color:var(--color-accent)] hover:text-[color:var(--color-accent)] transition-colors"
              aria-label={`Remove ${token}`}
            >
              {token} ×
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
