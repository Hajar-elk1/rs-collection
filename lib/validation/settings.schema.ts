import { z } from 'zod'
import { phoneSchema } from './shared'

export const settingsSchema = z.object({
  brandName: z.string().trim().min(1, 'Enter a brand name').max(80),
  tagline: z.string().trim().max(200).optional().or(z.literal('')),
  whatsappNumber: phoneSchema.optional().or(z.literal('')),
  instagramUrl: z.string().trim().url('Enter a valid URL').optional().or(z.literal('')),
  contactEmail: z.string().trim().email('Enter a valid email').optional().or(z.literal('')),
  announcementText: z.string().trim().max(160).optional().or(z.literal('')),
  announcementActive: z.coerce.boolean().default(false),
  lowStockThreshold: z.coerce.number().int().min(0).max(1000).default(3),
})

export const adminInviteSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
})

export type SettingsInput = z.input<typeof settingsSchema>
