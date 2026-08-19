'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { assertAdmin } from '@/lib/auth/require-admin'
import { productSchema } from '@/lib/validation/product.schema'
import { fail, logServerError, ok } from '@/lib/errors'
import { tags } from '@/lib/cache-tags'
import { slugify } from '@/lib/format'
import type { ActionResult, ProductStatus } from '@/types'

function fieldErrorsFrom(issues: { path: PropertyKey[]; message: string }[]) {
  const fieldErrors: Record<string, string[]> = {}
  for (const issue of issues) {
    const key = issue.path.map(String).join('.') || 'form'
    ;(fieldErrors[key] ??= []).push(issue.message)
  }
  return fieldErrors
}

function refresh(slug?: string) {
  revalidateTag(tags.products, 'max')
  if (slug) revalidateTag(tags.product(slug), 'max')
  revalidatePath('/admin/products')
  revalidatePath('/')
}

export async function createProductAction(raw: unknown): Promise<ActionResult<{ id: string }>> {
  try {
    await assertAdmin()

    const parsed = productSchema.safeParse(raw)
    if (!parsed.success) {
      return {
        ok: false,
        error: 'Check the highlighted fields.',
        fieldErrors: fieldErrorsFrom(parsed.error.issues),
      }
    }

    const v = parsed.data
    const supabase = await createClient()

    const { data: product, error } = await supabase
      .from('products')
      .insert({
        name: v.name,
        slug: v.slug,
        description: v.description || null,
        price_cents: v.priceCents,
        compare_at_cents: v.compareAtCents ?? null,
        collection_id: v.collectionId ?? null,
        video_url: v.videoUrl || null,
        size_order: v.sizeOrder,
        color_order: v.colorOrder,
        status: v.status,
        is_featured: v.isFeatured,
        is_new_arrival: v.isNewArrival,
        low_stock_threshold: v.lowStockThreshold,
      })
      .select('id')
      .single<{ id: string }>()

    if (error || !product) return fail(error?.message ?? 'Could not create the product')

    if (v.variants.length) {
      const { error: variantError } = await supabase.from('product_variants').insert(
        v.variants.map((variant) => ({
          product_id: product.id,
          size: variant.size,
          color: variant.color,
          color_hex: variant.colorHex || null,
          sku: variant.sku || null,
          stock: variant.stock,
          price_delta_cents: variant.priceDeltaCents,
          is_active: variant.isActive,
        })),
      )
      if (variantError) return fail(variantError.message)
    }

    refresh(v.slug)
    return ok({ id: product.id })
  } catch (error) {
    logServerError('createProduct', error)
    return fail(error)
  }
}

export async function updateProductAction(
  id: string,
  raw: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    await assertAdmin()

    const parsed = productSchema.safeParse(raw)
    if (!parsed.success) {
      return {
        ok: false,
        error: 'Check the highlighted fields.',
        fieldErrors: fieldErrorsFrom(parsed.error.issues),
      }
    }

    const v = parsed.data
    const supabase = await createClient()

    const { error } = await supabase
      .from('products')
      .update({
        name: v.name,
        slug: v.slug,
        description: v.description || null,
        price_cents: v.priceCents,
        compare_at_cents: v.compareAtCents ?? null,
        collection_id: v.collectionId ?? null,
        video_url: v.videoUrl || null,
        size_order: v.sizeOrder,
        color_order: v.colorOrder,
        status: v.status,
        is_featured: v.isFeatured,
        is_new_arrival: v.isNewArrival,
        low_stock_threshold: v.lowStockThreshold,
      })
      .eq('id', id)

    if (error) return fail(error.message)

    /**
     * Variant reconciliation: upsert what was submitted, delete what was
     * dropped. Deleting a variant an order references is safe — the foreign
     * key is ON DELETE SET NULL and order_items carries snapshots of size
     * and colour, so order history stays readable.
     */
    const submittedIds = v.variants
      .map((variant) => variant.id)
      .filter((variantId): variantId is string => Boolean(variantId))

    const { data: existing } = await supabase
      .from('product_variants')
      .select('id')
      .eq('product_id', id)
      .returns<{ id: string }[]>()

    const toDelete = (existing ?? [])
      .map((row) => row.id)
      .filter((existingId) => !submittedIds.includes(existingId))

    if (toDelete.length) {
      await supabase.from('product_variants').delete().in('id', toDelete)
    }

    if (v.variants.length) {
      const { error: variantError } = await supabase.from('product_variants').upsert(
        v.variants.map((variant) => ({
          ...(variant.id ? { id: variant.id } : {}),
          product_id: id,
          size: variant.size,
          color: variant.color,
          color_hex: variant.colorHex || null,
          sku: variant.sku || null,
          stock: variant.stock,
          price_delta_cents: variant.priceDeltaCents,
          is_active: variant.isActive,
        })),
        { onConflict: 'product_id,size,color' },
      )
      if (variantError) return fail(variantError.message)
    }

    refresh(v.slug)
    revalidatePath(`/products/${v.slug}`)
    return ok({ id })
  } catch (error) {
    logServerError('updateProduct', error)
    return fail(error)
  }
}

export async function deleteProductAction(id: string): Promise<ActionResult<null>> {
  try {
    await assertAdmin()
    const supabase = await createClient()
    const { error } = await supabase.from('products').delete().eq('id', id)
    if (error) return fail(error.message)
    refresh()
    return ok(null)
  } catch (error) {
    logServerError('deleteProduct', error)
    return fail(error)
  }
}

/** Duplicate as a draft, with variants copied and stock zeroed. */
export async function duplicateProductAction(id: string): Promise<ActionResult<{ id: string }>> {
  try {
    await assertAdmin()
    const supabase = await createClient()

    const { data: source } = await supabase
      .from('products')
      .select('*, variants:product_variants(*)')
      .eq('id', id)
      .maybeSingle()

    if (!source) return fail('That product no longer exists')

    const copySlug = `${slugify(source.name)}-copy-${Date.now().toString(36)}`

    const { data: copy, error } = await supabase
      .from('products')
      .insert({
        collection_id: source.collection_id,
        name: `${source.name} (copy)`,
        slug: copySlug,
        description: source.description,
        price_cents: source.price_cents,
        compare_at_cents: source.compare_at_cents,
        video_url: source.video_url,
        size_order: source.size_order,
        color_order: source.color_order,
        status: 'draft',
        is_featured: false,
        is_new_arrival: false,
        low_stock_threshold: source.low_stock_threshold,
      })
      .select('id')
      .single<{ id: string }>()

    if (error || !copy) return fail(error?.message ?? 'Could not duplicate')

    const variants = (source.variants ?? []) as {
      size: string
      color: string
      color_hex: string | null
      price_delta_cents: number
    }[]

    if (variants.length) {
      await supabase.from('product_variants').insert(
        variants.map((variant) => ({
          product_id: copy.id,
          size: variant.size,
          color: variant.color,
          color_hex: variant.color_hex,
          stock: 0,
          price_delta_cents: variant.price_delta_cents,
          is_active: true,
        })),
      )
    }

    refresh()
    return ok({ id: copy.id })
  } catch (error) {
    logServerError('duplicateProduct', error)
    return fail(error)
  }
}

export async function setProductStatusAction(
  id: string,
  status: ProductStatus,
): Promise<ActionResult<null>> {
  try {
    await assertAdmin()
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('products')
      .update({ status })
      .eq('id', id)
      .select('slug')
      .maybeSingle<{ slug: string }>()
    if (error) return fail(error.message)
    refresh(data?.slug)
    if (data?.slug) revalidatePath(`/products/${data.slug}`)
    return ok(null)
  } catch (error) {
    logServerError('setProductStatus', error)
    return fail(error)
  }
}
