'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { assertAdmin } from '@/lib/auth/require-admin'
import { collectionSchema, type CollectionParsed } from '@/lib/validation/collection.schema'
import { fail, logServerError, ok } from '@/lib/errors'
import { tags } from '@/lib/cache-tags'
import type { ActionResult } from '@/types'

function fieldErrorsFrom(issues: { path: PropertyKey[]; message: string }[]) {
  const fieldErrors: Record<string, string[]> = {}
  for (const issue of issues) {
    const key = issue.path.map(String).join('.') || 'form'
    ;(fieldErrors[key] ??= []).push(issue.message)
  }
  return fieldErrors
}

function toRow(v: CollectionParsed) {
  return {
    name: v.name,
    slug: v.slug,
    description: v.description || null,
    cover_image_url: v.coverImageUrl || null,
    campaign_video_url: v.campaignVideoUrl || null,
    release_date: v.releaseDate ? new Date(v.releaseDate).toISOString() : null,
    status: v.status,
    sort_order: v.sortOrder,
  }
}

function refresh(slug?: string) {
  revalidateTag(tags.collections, 'max')
  if (slug) revalidateTag(tags.collection(slug), 'max')
  revalidatePath('/admin/collections')
  revalidatePath('/collections')
  revalidatePath('/')
}

export async function createCollectionAction(raw: unknown): Promise<ActionResult<{ id: string }>> {
  try {
    await assertAdmin()

    const parsed = collectionSchema.safeParse(raw)
    if (!parsed.success) {
      return {
        ok: false,
        error: 'Check the highlighted fields.',
        fieldErrors: fieldErrorsFrom(parsed.error.issues),
      }
    }

    const supabase = await createClient()
    const { data, error } = await supabase
      .from('collections')
      .insert(toRow(parsed.data))
      .select('id')
      .single<{ id: string }>()

    if (error || !data) return fail(error?.message ?? 'Could not create the collection')

    refresh(parsed.data.slug)
    return ok({ id: data.id })
  } catch (error) {
    logServerError('createCollection', error)
    return fail(error)
  }
}

export async function updateCollectionAction(
  id: string,
  raw: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    await assertAdmin()

    const parsed = collectionSchema.safeParse(raw)
    if (!parsed.success) {
      return {
        ok: false,
        error: 'Check the highlighted fields.',
        fieldErrors: fieldErrorsFrom(parsed.error.issues),
      }
    }

    const supabase = await createClient()
    const { error } = await supabase.from('collections').update(toRow(parsed.data)).eq('id', id)
    if (error) return fail(error.message)

    refresh(parsed.data.slug)
    revalidatePath(`/collections/${parsed.data.slug}`)
    return ok({ id })
  } catch (error) {
    logServerError('updateCollection', error)
    return fail(error)
  }
}

/**
 * Products survive their collection being deleted — the foreign key is
 * ON DELETE SET NULL. A finished drop can be removed without taking its
 * pieces with it.
 */
export async function deleteCollectionAction(id: string): Promise<ActionResult<null>> {
  try {
    await assertAdmin()
    const supabase = await createClient()
    const { error } = await supabase.from('collections').delete().eq('id', id)
    if (error) return fail(error.message)
    refresh()
    return ok(null)
  } catch (error) {
    logServerError('deleteCollection', error)
    return fail(error)
  }
}
