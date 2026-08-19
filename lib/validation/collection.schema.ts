import { z } from 'zod'
import { slugSchema } from './shared'

export const collectionSchema = z.object({
  name: z.string().trim().min(1, 'Enter a collection name').max(120),
  slug: slugSchema,
  description: z.string().trim().max(2000).optional().or(z.literal('')),
  coverImageUrl: z.string().trim().optional().or(z.literal('')),
  campaignVideoUrl: z.string().trim().optional().or(z.literal('')),
  releaseDate: z.string().trim().optional().or(z.literal('')),
  status: z.enum(['draft', 'coming_soon', 'live', 'archived']),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
})

export type CollectionInput = z.input<typeof collectionSchema>
export type CollectionParsed = z.output<typeof collectionSchema>
