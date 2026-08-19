import { z } from 'zod'

export const ACCEPTED_IMAGE_TYPES = [
  'image/jpeg', 'image/png', 'image/webp', 'image/avif',
] as const

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB, matches the bucket limit

/**
 * Client-side gate. The bucket enforces the same limits server-side, so a
 * bypassed form still cannot upload a 200 MB file or an executable.
 */
export const imageFileSchema = z
  .instanceof(File)
  .refine((f) => f.size > 0, 'That file is empty')
  .refine((f) => f.size <= MAX_IMAGE_BYTES, 'Images must be 5 MB or smaller')
  .refine(
    (f) => (ACCEPTED_IMAGE_TYPES as readonly string[]).includes(f.type),
    'Use a JPEG, PNG, WebP or AVIF image',
  )

export function describeUploadRules(): string {
  return 'JPEG, PNG, WebP or AVIF · up to 5 MB each'
}

export const ACCEPTED_VIDEO_TYPES = ['video/mp4', 'video/webm'] as const

export const MAX_CAMPAIGN_IMAGE_BYTES = 8 * 1024 * 1024 // 8 MB — campaign covers run larger than product shots
export const MAX_CAMPAIGN_VIDEO_BYTES = 50 * 1024 * 1024 // matches the campaign bucket's file_size_limit

export const campaignImageFileSchema = z
  .instanceof(File)
  .refine((f) => f.size > 0, 'That file is empty')
  .refine((f) => f.size <= MAX_CAMPAIGN_IMAGE_BYTES, 'Images must be 8 MB or smaller')
  .refine(
    (f) => (ACCEPTED_IMAGE_TYPES as readonly string[]).includes(f.type),
    'Use a JPEG, PNG, WebP or AVIF image',
  )

export const campaignVideoFileSchema = z
  .instanceof(File)
  .refine((f) => f.size > 0, 'That file is empty')
  .refine((f) => f.size <= MAX_CAMPAIGN_VIDEO_BYTES, 'Videos must be 50 MB or smaller')
  .refine(
    (f) => (ACCEPTED_VIDEO_TYPES as readonly string[]).includes(f.type),
    'Use an MP4 or WebM video',
  )

export function describeCampaignImageRules(): string {
  return 'JPEG, PNG, WebP or AVIF · up to 8 MB'
}

export function describeCampaignVideoRules(): string {
  return 'MP4 or WebM · up to 50 MB'
}
