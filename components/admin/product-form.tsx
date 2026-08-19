'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Field, Input, Select, Textarea } from '@/components/ui/field'
import { VariantMatrix, type VariantDraft } from './variant-matrix'
import { ImageUploader } from './image-uploader'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { useToast } from '@/components/ui/toast'
import { Spinner } from '@/components/ui/states'
import { slugify } from '@/lib/format'
import {
  createProductAction, updateProductAction,
  deleteProductAction, duplicateProductAction,
} from '@/actions/products.admin'
import type { CollectionRow, ProductWithMedia } from '@/types'

export function ProductForm({
  product, collections,
}: {
  product?: ProductWithMedia
  collections: CollectionRow[]
}) {
  const router = useRouter()
  const toast = useToast()
  const [pending, startTransition] = useTransition()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [name, setName] = useState(product?.name ?? '')
  const [slug, setSlug] = useState(product?.slug ?? '')
  const [slugTouched, setSlugTouched] = useState(Boolean(product))
  const [description, setDescription] = useState(product?.description ?? '')
  const [price, setPrice] = useState(product ? (product.price_cents / 100).toString() : '')
  const [compareAt, setCompareAt] = useState(
    product?.compare_at_cents ? (product.compare_at_cents / 100).toString() : '',
  )
  const [collectionId, setCollectionId] = useState(product?.collection_id ?? '')
  const [status, setStatus] = useState(product?.status ?? 'draft')
  const [isFeatured, setIsFeatured] = useState(product?.is_featured ?? false)
  const [isNewArrival, setIsNewArrival] = useState(product?.is_new_arrival ?? false)
  const [lowStock, setLowStock] = useState(product?.low_stock_threshold ?? 3)

  const [sizeOrder, setSizeOrder] = useState<string[]>(product?.size_order ?? [])
  const [colorOrder, setColorOrder] = useState<string[]>(product?.color_order ?? [])
  const [variants, setVariants] = useState<VariantDraft[]>(
    product?.variants.map((v) => ({
      id: v.id,
      size: v.size,
      color: v.color,
      colorHex: v.color_hex ?? '',
      sku: v.sku ?? '',
      stock: v.stock,
      priceDeltaCents: v.price_delta_cents,
      isActive: v.is_active,
    })) ?? [],
  )

  function handleNameChange(value: string) {
    setName(value)
    if (!slugTouched) setSlug(slugify(value))
  }

  function submit() {
    setErrors({})

    const payload = {
      name, slug, description,
      priceCents: price,
      compareAtCents: compareAt || null,
      collectionId: collectionId || null,
      videoUrl: '',
      sizeOrder, colorOrder,
      status,
      isFeatured, isNewArrival,
      lowStockThreshold: lowStock,
      variants,
    }

    startTransition(async () => {
      const result = product
        ? await updateProductAction(product.id, payload)
        : await createProductAction(payload)

      if (!result.ok) {
        if (result.fieldErrors) {
          setErrors(
            Object.fromEntries(
              Object.entries(result.fieldErrors).map(([k, v]) => [k, v[0] ?? '']),
            ),
          )
        }
        toast(result.error, 'error')
        return
      }

      toast(product ? 'Saved' : 'Product created')
      router.push(`/admin/products/${result.data.id}/edit`)
      router.refresh()
    })
  }

  function handleDelete() {
    startTransition(async () => {
      if (!product) return
      const result = await deleteProductAction(product.id)
      if (!result.ok) { toast(result.error, 'error'); return }
      toast('Product deleted')
      router.push('/admin/products')
    })
  }

  function handleDuplicate() {
    startTransition(async () => {
      if (!product) return
      const result = await duplicateProductAction(product.id)
      if (!result.ok) { toast(result.error, 'error'); return }
      toast('Duplicated as a draft')
      router.push(`/admin/products/${result.data.id}/edit`)
    })
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <Section title="Details">
        <div className="grid sm:grid-cols-2 gap-6">
          <Field label="Name" required error={errors.name}>
            {(props) => (
              <Input {...props} value={name} onChange={(e) => handleNameChange(e.target.value)} />
            )}
          </Field>

          <Field label="URL slug" required error={errors.slug} hint={`/products/${slug || '…'}`}>
            {(props) => (
              <Input
                {...props}
                value={slug}
                onChange={(e) => { setSlugTouched(true); setSlug(slugify(e.target.value)) }}
              />
            )}
          </Field>
        </div>

        <Field label="Description" error={errors.description}>
          {(props) => (
            <Textarea
              {...props}
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Fabric, fit, how it runs. Write what you'd tell someone in the shop."
            />
          )}
        </Field>

        <div className="grid sm:grid-cols-3 gap-6">
          <Field label="Price (MAD)" required error={errors.priceCents}>
            {(props) => (
              <Input
                {...props}
                inputMode="decimal"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="890"
              />
            )}
          </Field>

          <Field label="Compare at" error={errors.compareAtCents} hint="Shows a strikethrough">
            {(props) => (
              <Input
                {...props}
                inputMode="decimal"
                value={compareAt}
                onChange={(e) => setCompareAt(e.target.value)}
                placeholder="Optional"
              />
            )}
          </Field>

          <Field label="Low stock alert" error={errors.lowStockThreshold}>
            {(props) => (
              <Input
                {...props}
                type="number"
                min={0}
                value={lowStock}
                onChange={(e) => setLowStock(Number(e.target.value))}
              />
            )}
          </Field>
        </div>
      </Section>

      <Section title="Placement">
        <div className="grid sm:grid-cols-2 gap-6">
          <Field label="Collection" error={errors.collectionId}>
            {(props) => (
              <Select {...props} value={collectionId} onChange={(e) => setCollectionId(e.target.value)}>
                <option value="">No collection</option>
                {collections.map((collection) => (
                  <option key={collection.id} value={collection.id}>
                    {collection.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>

          <Field label="Status" error={errors.status}>
            {(props) => (
              <Select
                {...props}
                value={status}
                onChange={(e) => setStatus(e.target.value as typeof status)}
              >
                <option value="draft">Draft — not on the site</option>
                <option value="published">Published — live and orderable</option>
                <option value="hidden">Hidden — reachable only by direct link</option>
                <option value="sold_out">Sold out — visible, not orderable</option>
              </Select>
            )}
          </Field>
        </div>

        <div className="flex flex-wrap gap-6 pt-2">
          <Checkbox label="Featured on the homepage" checked={isFeatured} onChange={setIsFeatured} />
          <Checkbox label="Mark as new arrival" checked={isNewArrival} onChange={setIsNewArrival} />
        </div>
      </Section>

      <Section
        title="Variants and stock"
        description="Stock lives here, per colour and size. A product can't be published without at least one variant."
      >
        {errors.variants && (
          <p role="alert" className="type-caption text-[color:var(--color-accent)]">{errors.variants}</p>
        )}
        <VariantMatrix
          variants={variants}
          onChange={setVariants}
          sizeOrder={sizeOrder}
          colorOrder={colorOrder}
          onOrderChange={(sizes, colors) => { setSizeOrder(sizes); setColorOrder(colors) }}
        />
      </Section>

      {product ? (
        <Section title="Images">
          <ImageUploader productId={product.id} images={product.images} />
        </Section>
      ) : (
        <Section title="Images">
          <p className="type-caption text-[color:var(--color-ink-faint)]">
            Save the product first, then upload images.
          </p>
        </Section>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[color:var(--color-line)]">
        <button onClick={submit} disabled={pending} className="btn-solid type-label px-8 py-4">
          {pending ? <><Spinner /> Saving</> : product ? 'Save changes' : 'Create product'}
        </button>

        {product && (
          <>
            <button onClick={handleDuplicate} disabled={pending} className="btn-outline type-label px-6 py-4">
              Duplicate
            </button>
            <button
              onClick={() => setConfirmDelete(true)}
              disabled={pending}
              className="type-label ml-auto text-[color:var(--color-accent)] link-rule"
            >
              Delete product
            </button>
          </>
        )}
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this product?"
        description="Images and variants go with it. Past orders keep their own record of what was bought, so order history stays intact."
        confirmLabel="Delete"
        destructive
        onConfirm={() => { setConfirmDelete(false); handleDelete() }}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  )
}

function Section({
  title, description, children,
}: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <section className="border border-[color:var(--color-line)] p-5 lg:p-6 space-y-6">
      <div>
        <h2 className="type-label text-[color:var(--color-ink-faint)]">{title}</h2>
        {description && (
          <p className="type-caption mt-2 text-[color:var(--color-ink-muted)] max-w-[60ch]">
            {description}
          </p>
        )}
      </div>
      {children}
    </section>
  )
}

function Checkbox({
  label, checked, onChange,
}: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className="flex items-center gap-3 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-[color:var(--color-ink)]"
      />
      <span className="text-sm">{label}</span>
    </label>
  )
}
