import { z } from 'zod'

/**
 * Moroccan mobile numbers, accepting the four ways people actually type them:
 *   0612345678 · +212612345678 · 212612345678 · 06 12 34 56 78
 * Spaces, dots and dashes are stripped before validation.
 */
export const phoneSchema = z
  .string()
  .trim()
  .min(1, 'Enter a phone number')
  .transform((v) => v.replace(/[\s.\-()]/g, ''))
  .refine(
    (v) => /^(?:\+?212|0)[5-7]\d{8}$/.test(v) || /^\+?\d{8,15}$/.test(v),
    'That does not look like a valid phone number',
  )
  /** Stored in full international form, digits only. */
  .transform((v) => {
    const digits = v.replace(/\D/g, '')
    if (digits.startsWith('212')) return digits
    if (digits.startsWith('0')) return `212${digits.slice(1)}`
    return digits
  })

export const slugSchema = z
  .string()
  .trim()
  .min(1, 'Enter a URL slug')
  .max(80, 'Slug is too long')
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Lowercase letters, numbers and hyphens only')

export const uuidSchema = z.string().uuid('Invalid identifier')

/**
 * Accepts "189" or "189,90" or "189.90" and returns integer centimes.
 * Floats never enter the database.
 */
export const priceSchema = z
  .union([z.string(), z.number()])
  .transform((v) => (typeof v === 'number' ? v.toString() : v.trim().replace(',', '.')))
  .refine((v) => /^\d+(\.\d{1,2})?$/.test(v), 'Enter a price like 189 or 189.90')
  .transform((v) => Math.round(parseFloat(v) * 100))

export const nonEmpty = (label: string, max = 200) =>
  z.string().trim().min(1, `Enter ${label}`).max(max, `${label} is too long`)
