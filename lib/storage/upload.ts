'use client'

import { createClient } from '@/lib/supabase/client'
import {
  imageFileSchema, campaignImageFileSchema, campaignVideoFileSchema,
} from '@/lib/validation/media.schema'
import { buildStoragePath, buildCampaignStoragePath } from './image-path'
import type { z } from 'zod'

export interface UploadResult {
  storagePath: string
  width: number | null
  height: number | null
}

/**
 * Uploads from the browser using the admin's own session, so the storage
 * policy `admin write product media` applies. The service-role key is never
 * involved in this path.
 */
export async function uploadProductImage(
  productId: string,
  file: File,
): Promise<UploadResult> {
  const parsed = imageFileSchema.safeParse(file)
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? 'That file cannot be uploaded')
  }

  const supabase = createClient()
  const storagePath = buildStoragePath(productId, file.name)

  const { error } = await supabase.storage
    .from('products')
    .upload(storagePath, file, { cacheControl: '31536000', upsert: false })

  if (error) throw new Error(error.message)

  const dimensions = await readDimensions(file)
  return { storagePath, ...dimensions }
}

export async function deleteProductImage(storagePath: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.storage.from('products').remove([storagePath])
  if (error) throw new Error(error.message)
}

/**
 * Same admin-session upload path as products, aimed at the `campaign`
 * bucket used for collection cover images and campaign videos.
 */
async function uploadToCampaignBucket(
  collectionId: string,
  file: File,
  schema: z.ZodType<File>,
): Promise<UploadResult> {
  const parsed = schema.safeParse(file)
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? 'That file cannot be uploaded')
  }

  const supabase = createClient()
  const storagePath = buildCampaignStoragePath(collectionId, file.name)

  const { error } = await supabase.storage
    .from('campaign')
    .upload(storagePath, file, { cacheControl: '31536000', upsert: false })

  if (error) throw new Error(error.message)

  const dimensions = file.type.startsWith('image/')
    ? await readDimensions(file)
    : { width: null, height: null }
  return { storagePath, ...dimensions }
}

export function uploadCampaignImage(collectionId: string, file: File): Promise<UploadResult> {
  return uploadToCampaignBucket(collectionId, file, campaignImageFileSchema)
}

export function uploadCampaignVideo(collectionId: string, file: File): Promise<UploadResult> {
  return uploadToCampaignBucket(collectionId, file, campaignVideoFileSchema)
}

function readDimensions(file: File): Promise<{ width: number | null; height: number | null }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve({ width: img.naturalWidth, height: img.naturalHeight })
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      resolve({ width: null, height: null })
    }
    img.src = url
  })
}
