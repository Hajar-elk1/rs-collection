'use client'

import Image from 'next/image'
import { useRef, useState, useTransition } from 'react'
import { Star, Trash2, ArrowLeft, ArrowRight, Upload } from 'lucide-react'
import { uploadProductImage } from '@/lib/storage/upload'
import {
  registerProductImageAction, deleteProductImageAction,
  reorderProductImagesAction, setPrimaryImageAction,
} from '@/actions/media.admin'
import { imageUrlOrPlaceholder } from '@/lib/storage/image-path'
import { describeUploadRules } from '@/lib/validation/media.schema'
import { useToast } from '@/components/ui/toast'
import { Spinner } from '@/components/ui/states'
import type { ProductImageRow } from '@/types'

/**
 * Reordering uses explicit arrows rather than drag-and-drop: drag targets
 * are unreliable on touch, and you will be doing this from a phone.
 */
export function ImageUploader({
  productId, images: initialImages,
}: {
  productId: string
  images: ProductImageRow[]
}) {
  const [images, setImages] = useState(initialImages)
  const [uploading, setUploading] = useState(false)
  const [, startTransition] = useTransition()
  const inputRef = useRef<HTMLInputElement>(null)
  const toast = useToast()

  async function handleFiles(fileList: FileList | null) {
    if (!fileList?.length) return
    setUploading(true)

    for (const file of Array.from(fileList)) {
      try {
        const { storagePath, width, height } = await uploadProductImage(productId, file)
        const result = await registerProductImageAction({
          productId, storagePath, width, height,
          altText: file.name.replace(/\.[^.]+$/, ''),
        })

        if (!result.ok) { toast(result.error, 'error'); continue }

        setImages((current) => [
          ...current,
          {
            id: result.data.id,
            product_id: productId,
            storage_path: storagePath,
            alt_text: null,
            kind: 'image',
            sort_order: current.length,
            is_primary: current.length === 0,
            width, height,
            created_at: new Date().toISOString(),
          },
        ])
      } catch (error) {
        toast(error instanceof Error ? error.message : 'Upload failed', 'error')
      }
    }

    setUploading(false)
    if (inputRef.current) inputRef.current.value = ''
  }

  function remove(imageId: string) {
    const previous = images
    setImages((current) => current.filter((i) => i.id !== imageId))

    startTransition(async () => {
      const result = await deleteProductImageAction(imageId, productId)
      if (!result.ok) { setImages(previous); toast(result.error, 'error') }
    })
  }

  function makePrimary(imageId: string) {
    setImages((current) =>
      current.map((i) => ({ ...i, is_primary: i.id === imageId })))

    startTransition(async () => {
      const result = await setPrimaryImageAction(imageId, productId)
      if (!result.ok) toast(result.error, 'error')
    })
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= images.length) return

    const next = [...images]
    const moved = next[index]!
    next[index] = next[target]!
    next[target] = moved
    setImages(next)

    startTransition(async () => {
      const result = await reorderProductImagesAction(productId, next.map((i) => i.id))
      if (!result.ok) toast(result.error, 'error')
    })
  }

  return (
    <div className="space-y-5">
      <div>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          onChange={(e) => void handleFiles(e.target.files)}
          className="sr-only"
          id="product-images"
        />
        <label
          htmlFor="product-images"
          className="btn-outline type-label px-5 py-3 cursor-pointer inline-flex"
        >
          {uploading ? <><Spinner /> Uploading</> : <><Upload size={13} strokeWidth={1.5} /> Add images</>}
        </label>
        <p className="type-caption mt-2.5 text-[color:var(--color-ink-faint)]">
          {describeUploadRules()} · the starred image is used on cards and link previews
        </p>
      </div>

      {images.length === 0 ? (
        <div className="border border-dashed border-[color:var(--color-line)] py-14 text-center">
          <p className="text-sm">No images yet.</p>
          <p className="type-caption mt-2 text-[color:var(--color-ink-faint)]">
            Shoot the actual garment. What you upload is what customers see.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {images.map((image, index) => (
            <li key={image.id} className="relative group">
              <div className="relative aspect-[4/5] bg-[color:var(--color-paper-alt)]">
                <Image
                  src={imageUrlOrPlaceholder(image.storage_path)}
                  alt={image.alt_text ?? ''}
                  fill
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="object-cover"
                />
                {image.is_primary && (
                  <span className="absolute top-2 left-2 type-label bg-[color:var(--color-ink)] text-[color:var(--color-paper)] px-2 py-1">
                    Primary
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between mt-2 gap-1">
                <div className="flex gap-0.5">
                  <IconButton onClick={() => move(index, -1)} disabled={index === 0} label="Move earlier">
                    <ArrowLeft size={13} strokeWidth={1.5} />
                  </IconButton>
                  <IconButton onClick={() => move(index, 1)} disabled={index === images.length - 1} label="Move later">
                    <ArrowRight size={13} strokeWidth={1.5} />
                  </IconButton>
                </div>

                <div className="flex gap-0.5">
                  <IconButton
                    onClick={() => makePrimary(image.id)}
                    disabled={image.is_primary}
                    label="Set as primary"
                  >
                    <Star size={13} strokeWidth={1.5} fill={image.is_primary ? 'currentColor' : 'none'} />
                  </IconButton>
                  <IconButton onClick={() => remove(image.id)} label="Delete image" destructive>
                    <Trash2 size={13} strokeWidth={1.5} />
                  </IconButton>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function IconButton({
  onClick, disabled, label, destructive, children,
}: {
  onClick: () => void
  disabled?: boolean
  label: string
  destructive?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`p-1.5 border border-[color:var(--color-line)] transition-colors disabled:opacity-25 ${
        destructive
          ? 'hover:border-[color:var(--color-accent)] hover:text-[color:var(--color-accent)]'
          : 'hover:border-[color:var(--color-ink)]'
      }`}
    >
      {children}
    </button>
  )
}
