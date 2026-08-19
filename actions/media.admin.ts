'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { assertAdmin } from '@/lib/auth/require-admin'
import { fail, logServerError, ok } from '@/lib/errors'
import { tags } from '@/lib/cache-tags'
import type { ActionResult } from '@/types'

/**
 * The public product page is statically generated, so a plain
 * `revalidateTag` here does nothing for it — nothing in getProductBySlug's
 * fetch chain is tagged. `revalidatePath` is what actually busts that
 * page's cache (same pattern updateProductAction uses), so every image
 * mutation needs the product's slug — and its collection's, since the same
 * photo also appears on that collection's page and the homepage.
 */
async function revalidateProduct(
  supabase: Awaited<ReturnType<typeof createClient>>,
  productId: string,
) {
  const { data } = await supabase
    .from('products')
    .select('slug, collection:collections(slug)')
    .eq('id', productId)
    .maybeSingle<{ slug: string; collection: { slug: string } | null }>()

  revalidateTag(tags.products, 'max')
  revalidatePath('/admin/products')
  revalidatePath(`/admin/products/${productId}/edit`)
  revalidatePath('/')
  if (data?.slug) revalidatePath(`/products/${data.slug}`)
  if (data?.collection?.slug) revalidatePath(`/collections/${data.collection.slug}`)
}

export async function registerProductImageAction(input: {
  productId: string
  storagePath: string
  altText?: string
  width?: number | null
  height?: number | null
}): Promise<ActionResult<{ id: string }>> {
  try {
    await assertAdmin()
    const supabase = await createClient()

    const { count } = await supabase
      .from('product_images')
      .select('id', { count: 'exact', head: true })
      .eq('product_id', input.productId)

    const existing = count ?? 0

    const { data, error } = await supabase
      .from('product_images')
      .insert({
        product_id: input.productId,
        storage_path: input.storagePath,
        alt_text: input.altText || null,
        sort_order: existing,
        is_primary: existing === 0,      // first image uploaded becomes primary
        width: input.width ?? null,
        height: input.height ?? null,
      })
      .select('id')
      .single<{ id: string }>()

    if (error || !data) return fail(error?.message ?? 'Could not save the image')

    await revalidateProduct(supabase, input.productId)
    return ok({ id: data.id })
  } catch (error) {
    logServerError('registerProductImage', error)
    return fail(error)
  }
}

export async function deleteProductImageAction(
  imageId: string,
  productId: string,
): Promise<ActionResult<null>> {
  try {
    await assertAdmin()
    const supabase = await createClient()

    const { data: image } = await supabase
      .from('product_images')
      .select('storage_path, is_primary')
      .eq('id', imageId)
      .maybeSingle<{ storage_path: string; is_primary: boolean }>()

    if (!image) return fail('That image no longer exists')

    await supabase.storage.from('products').remove([image.storage_path])

    const { error } = await supabase.from('product_images').delete().eq('id', imageId)
    if (error) return fail(error.message)

    // Never leave a product without a primary image.
    if (image.is_primary) {
      const { data: next } = await supabase
        .from('product_images')
        .select('id')
        .eq('product_id', productId)
        .order('sort_order', { ascending: true })
        .limit(1)
        .maybeSingle<{ id: string }>()

      if (next) {
        await supabase.from('product_images').update({ is_primary: true }).eq('id', next.id)
      }
    }

    await revalidateProduct(supabase, productId)
    return ok(null)
  } catch (error) {
    logServerError('deleteProductImage', error)
    return fail(error)
  }
}

export async function reorderProductImagesAction(
  productId: string,
  orderedIds: string[],
): Promise<ActionResult<null>> {
  try {
    await assertAdmin()
    const supabase = await createClient()

    for (const [index, id] of orderedIds.entries()) {
      const { error } = await supabase
        .from('product_images')
        .update({ sort_order: index })
        .eq('id', id)
        .eq('product_id', productId)
      if (error) return fail(error.message)
    }

    await revalidateProduct(supabase, productId)
    return ok(null)
  } catch (error) {
    logServerError('reorderProductImages', error)
    return fail(error)
  }
}

export async function setPrimaryImageAction(
  imageId: string,
  productId: string,
): Promise<ActionResult<null>> {
  try {
    await assertAdmin()
    const supabase = await createClient()

    // The partial unique index allows only one primary row, so clear the old
    // one before setting the new one.
    await supabase
      .from('product_images')
      .update({ is_primary: false })
      .eq('product_id', productId)
      .eq('is_primary', true)

    const { error } = await supabase
      .from('product_images')
      .update({ is_primary: true })
      .eq('id', imageId)
    if (error) return fail(error.message)

    await revalidateProduct(supabase, productId)
    return ok(null)
  } catch (error) {
    logServerError('setPrimaryImage', error)
    return fail(error)
  }
}
