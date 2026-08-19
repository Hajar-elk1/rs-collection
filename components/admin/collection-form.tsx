'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Upload } from 'lucide-react'
import { Field, Input, Select, Textarea } from '@/components/ui/field'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { useToast } from '@/components/ui/toast'
import { Spinner } from '@/components/ui/states'
import { slugify } from '@/lib/format'
import { uploadCampaignImage, uploadCampaignVideo } from '@/lib/storage/upload'
import { publicImageUrl } from '@/lib/storage/image-path'
import { describeCampaignImageRules, describeCampaignVideoRules } from '@/lib/validation/media.schema'
import {
  createCollectionAction, updateCollectionAction, deleteCollectionAction,
} from '@/actions/collections.admin'
import type { CollectionRow } from '@/types'

export function CollectionForm({ collection }: { collection?: CollectionRow }) {
  const router = useRouter()
  const toast = useToast()
  const [pending, startTransition] = useTransition()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [name, setName] = useState(collection?.name ?? '')
  const [slug, setSlug] = useState(collection?.slug ?? '')
  const [slugTouched, setSlugTouched] = useState(Boolean(collection))
  const [description, setDescription] = useState(collection?.description ?? '')
  const [coverImageUrl, setCoverImageUrl] = useState(collection?.cover_image_url ?? '')
  const [campaignVideoUrl, setCampaignVideoUrl] = useState(collection?.campaign_video_url ?? '')
  const [releaseDate, setReleaseDate] = useState(
    collection?.release_date ? collection.release_date.slice(0, 10) : '',
  )
  const [status, setStatus] = useState(collection?.status ?? 'draft')
  const [sortOrder, setSortOrder] = useState(collection?.sort_order ?? 0)

  const [uploadingCover, setUploadingCover] = useState(false)
  const [uploadingVideo, setUploadingVideo] = useState(false)

  // Uploads publish immediately rather than waiting for "Save changes" —
  // matches how product image uploads already behave, and means an admin
  // who only ever uploads a cover photo doesn't need to know Save exists.
  async function publishField(field: 'coverImageUrl' | 'campaignVideoUrl', value: string) {
    if (!collection) return
    const result = await updateCollectionAction(collection.id, {
      name, slug, description, releaseDate, status, sortOrder,
      coverImageUrl, campaignVideoUrl,
      [field]: value,
    })
    if (!result.ok) throw new Error(result.error)
  }

  async function handleCoverUpload(file: File | undefined) {
    if (!file || !collection) return
    setUploadingCover(true)
    try {
      const { storagePath } = await uploadCampaignImage(collection.id, file)
      const url = publicImageUrl(storagePath, 'campaign') ?? ''
      await publishField('coverImageUrl', url)
      setCoverImageUrl(url)
      toast('Cover image published')
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Upload failed', 'error')
    } finally {
      setUploadingCover(false)
    }
  }

  async function handleVideoUpload(file: File | undefined) {
    if (!file || !collection) return
    setUploadingVideo(true)
    try {
      const { storagePath } = await uploadCampaignVideo(collection.id, file)
      const url = publicImageUrl(storagePath, 'campaign') ?? ''
      await publishField('campaignVideoUrl', url)
      setCampaignVideoUrl(url)
      toast('Campaign video published')
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Upload failed', 'error')
    } finally {
      setUploadingVideo(false)
    }
  }

  function submit() {
    setErrors({})
    const payload = {
      name, slug, description, coverImageUrl, campaignVideoUrl,
      releaseDate, status, sortOrder,
    }

    startTransition(async () => {
      const result = collection
        ? await updateCollectionAction(collection.id, payload)
        : await createCollectionAction(payload)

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

      toast(collection ? 'Saved' : 'Collection created')
      router.push('/admin/collections')
      router.refresh()
    })
  }

  function handleDelete() {
    startTransition(async () => {
      if (!collection) return
      const result = await deleteCollectionAction(collection.id)
      if (!result.ok) { toast(result.error, 'error'); return }
      toast('Collection deleted')
      router.push('/admin/collections')
    })
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <section className="border border-[color:var(--color-line)] p-5 lg:p-6 space-y-6">
        <div className="grid sm:grid-cols-2 gap-6">
          <Field label="Name" required error={errors.name}>
            {(props) => (
              <Input
                {...props}
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (!slugTouched) setSlug(slugify(e.target.value))
                }}
                placeholder="Drop 01"
              />
            )}
          </Field>

          <Field label="URL slug" required error={errors.slug} hint={`/collections/${slug || '…'}`}>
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
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What this drop is, in a sentence or two."
            />
          )}
        </Field>

        <div className="grid sm:grid-cols-3 gap-6">
          <Field label="Status" error={errors.status}>
            {(props) => (
              <Select {...props} value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
                <option value="draft">Draft — hidden</option>
                <option value="coming_soon">Coming soon — teased, not shoppable</option>
                <option value="live">Live — shoppable</option>
                <option value="archived">Archived — hidden</option>
              </Select>
            )}
          </Field>

          <Field label="Release date" error={errors.releaseDate}>
            {(props) => (
              <Input {...props} type="date" value={releaseDate} onChange={(e) => setReleaseDate(e.target.value)} />
            )}
          </Field>

          <Field label="Sort order" error={errors.sortOrder} hint="Lower shows first">
            {(props) => (
              <Input
                {...props}
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
              />
            )}
          </Field>
        </div>
      </section>

      <section className="border border-[color:var(--color-line)] p-5 lg:p-6 space-y-8">
        <div>
          <h2 className="type-label text-[color:var(--color-ink-faint)]">Campaign media</h2>
          <p className="type-caption mt-2 text-[color:var(--color-ink-muted)] max-w-[60ch]">
            Uploads publish immediately. Pasting a path under <code>/media/collections/</code>
            instead — for a file already checked into the repo — needs Save changes below.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 sm:items-start">
          {coverImageUrl && (
            <div className="relative w-28 aspect-[4/5] shrink-0 bg-[color:var(--color-paper-alt)]">
              <Image src={coverImageUrl} alt="" fill sizes="112px" className="object-cover" />
            </div>
          )}
          <div className="flex-1 min-w-0 space-y-3">
            <div>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={(e) => { void handleCoverUpload(e.target.files?.[0]); e.target.value = '' }}
                className="sr-only"
                id="collection-cover-upload"
                disabled={!collection}
              />
              <label
                htmlFor="collection-cover-upload"
                className={`btn-outline type-label px-5 py-3 inline-flex ${
                  collection ? 'cursor-pointer' : 'opacity-40 cursor-not-allowed'
                }`}
              >
                {uploadingCover
                  ? <><Spinner /> Uploading</>
                  : <><Upload size={13} strokeWidth={1.5} /> Upload cover image</>}
              </label>
              <p className="type-caption mt-2.5 text-[color:var(--color-ink-faint)]">
                {collection ? describeCampaignImageRules() : 'Save the collection first, then upload media.'}
              </p>
            </div>

            <Field label="Cover image path or URL" error={errors.coverImageUrl} hint="/media/collections/drop-01.jpg">
              {(props) => (
                <Input {...props} value={coverImageUrl} onChange={(e) => setCoverImageUrl(e.target.value)} />
              )}
            </Field>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 sm:items-start">
          {campaignVideoUrl && (
            // eslint-disable-next-line jsx-a11y/media-has-caption -- muted preview, no dialogue
            <video
              src={campaignVideoUrl}
              className="w-28 aspect-[4/5] shrink-0 object-cover bg-[color:var(--color-paper-alt)]"
              muted
              playsInline
              controls
            />
          )}
          <div className="flex-1 min-w-0 space-y-3">
            <div>
              <input
                type="file"
                accept="video/mp4,video/webm"
                onChange={(e) => { void handleVideoUpload(e.target.files?.[0]); e.target.value = '' }}
                className="sr-only"
                id="collection-video-upload"
                disabled={!collection}
              />
              <label
                htmlFor="collection-video-upload"
                className={`btn-outline type-label px-5 py-3 inline-flex ${
                  collection ? 'cursor-pointer' : 'opacity-40 cursor-not-allowed'
                }`}
              >
                {uploadingVideo
                  ? <><Spinner /> Uploading</>
                  : <><Upload size={13} strokeWidth={1.5} /> Upload campaign video</>}
              </label>
              <p className="type-caption mt-2.5 text-[color:var(--color-ink-faint)]">
                {collection ? describeCampaignVideoRules() : 'Save the collection first, then upload media.'}
              </p>
            </div>

            <Field label="Campaign video path or URL" error={errors.campaignVideoUrl} hint="/media/collections/drop-01.mp4">
              {(props) => (
                <Input {...props} value={campaignVideoUrl} onChange={(e) => setCampaignVideoUrl(e.target.value)} />
              )}
            </Field>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button onClick={submit} disabled={pending} className="btn-solid type-label px-8 py-4">
          {pending ? <><Spinner /> Saving</> : collection ? 'Save changes' : 'Create collection'}
        </button>

        {collection && (
          <button
            onClick={() => setConfirmDelete(true)}
            disabled={pending}
            className="type-label ml-auto text-[color:var(--color-accent)] link-rule"
          >
            Delete collection
          </button>
        )}
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this collection?"
        description="Products in it are kept — they simply lose their collection. Nothing is lost."
        confirmLabel="Delete"
        destructive
        onConfirm={() => { setConfirmDelete(false); handleDelete() }}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  )
}
