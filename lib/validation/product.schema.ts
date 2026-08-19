import { z } from 'zod'
import { priceSchema, slugSchema, uuidSchema } from './shared'

export const variantInputSchema = z.object({
  id: uuidSchema.optional(),
  size: z.string().trim().min(1, 'Size is required').max(24),
  color: z.string().trim().min(1, 'Colour is required').max(40),
  colorHex: z
    .string().trim()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Use a hex value like #111111')
    .optional()
    .or(z.literal('')),
  sku: z.string().trim().max(64).optional().or(z.literal('')),
  stock: z.coerce.number().int().min(0, 'Stock cannot be negative').max(100000),
  priceDeltaCents: z.coerce.number().int().default(0),
  isActive: z.coerce.boolean().default(true),
})

export const productSchema = z
  .object({
    name: z.string().trim().min(1, 'Enter a product name').max(160),
    slug: slugSchema,
    description: z.string().trim().max(4000).optional().or(z.literal('')),
    priceCents: priceSchema,
    compareAtCents: priceSchema.optional().nullable(),
    collectionId: uuidSchema.nullable().optional(),
    videoUrl: z.string().url('Enter a valid URL').optional().or(z.literal('')),
    sizeOrder: z.array(z.string().trim().min(1)).default([]),
    colorOrder: z.array(z.string().trim().min(1)).default([]),
    status: z.enum(['draft', 'published', 'hidden', 'sold_out']),
    isFeatured: z.coerce.boolean().default(false),
    isNewArrival: z.coerce.boolean().default(false),
    lowStockThreshold: z.coerce.number().int().min(0).max(1000).default(3),
    variants: z.array(variantInputSchema).default([]),
  })
  .refine(
    (v) => v.compareAtCents == null || v.compareAtCents > v.priceCents,
    { path: ['compareAtCents'], message: 'Compare-at price must be higher than the price' },
  )
  .refine(
    (v) => v.status !== 'published' || v.variants.length > 0,
    { path: ['variants'], message: 'Add at least one variant before publishing' },
  )

export type ProductInput = z.input<typeof productSchema>
export type ProductParsed = z.output<typeof productSchema>
