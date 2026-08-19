'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Field, Input, Textarea } from '@/components/ui/field'
import { useToast } from '@/components/ui/toast'
import { Spinner } from '@/components/ui/states'
import { updateSettingsAction, inviteAdminAction } from '@/actions/settings.admin'
import type { SettingsRow } from '@/types'

export function SettingsForm({ settings, envWhatsApp }: { settings: SettingsRow; envWhatsApp: string }) {
  const router = useRouter()
  const toast = useToast()
  const [pending, startTransition] = useTransition()
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [brandName, setBrandName] = useState(settings.brand_name)
  const [tagline, setTagline] = useState(settings.tagline ?? '')
  const [whatsappNumber, setWhatsappNumber] = useState(settings.whatsapp_number ?? '')
  const [instagramUrl, setInstagramUrl] = useState(settings.instagram_url ?? '')
  const [contactEmail, setContactEmail] = useState(settings.contact_email ?? '')
  const [announcementText, setAnnouncementText] = useState(settings.announcement_text ?? '')
  const [announcementActive, setAnnouncementActive] = useState(settings.announcement_active)
  const [lowStockThreshold, setLowStockThreshold] = useState(settings.low_stock_threshold)

  const [inviteEmail, setInviteEmail] = useState('')

  function save() {
    setErrors({})
    startTransition(async () => {
      const result = await updateSettingsAction({
        brandName, tagline, whatsappNumber, instagramUrl, contactEmail,
        announcementText, announcementActive, lowStockThreshold,
      })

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

      toast('Settings saved')
      router.refresh()
    })
  }

  function invite() {
    startTransition(async () => {
      const result = await inviteAdminAction({ email: inviteEmail })
      if (!result.ok) { toast(result.error, 'error'); return }
      toast(`Invitation sent to ${result.data.email}`)
      setInviteEmail('')
    })
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <Panel title="Brand">
        <div className="grid sm:grid-cols-2 gap-6">
          <Field label="Brand name" required error={errors.brandName}>
            {(props) => <Input {...props} value={brandName} onChange={(e) => setBrandName(e.target.value)} />}
          </Field>

          <Field label="Instagram URL" error={errors.instagramUrl}>
            {(props) => (
              <Input
                {...props}
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                placeholder="https://instagram.com/yourbrand"
              />
            )}
          </Field>
        </div>

        <Field label="Tagline" error={errors.tagline} hint="Shown under the hero headline">
          {(props) => <Textarea {...props} rows={2} value={tagline} onChange={(e) => setTagline(e.target.value)} />}
        </Field>
      </Panel>

      <Panel
        title="WhatsApp"
        description="Orders open a chat with this number. Leave it blank to fall back to NEXT_PUBLIC_WHATSAPP_NUMBER."
      >
        <Field
          label="WhatsApp number"
          error={errors.whatsappNumber}
          hint={envWhatsApp ? `Environment fallback: ${envWhatsApp}` : 'No environment fallback set'}
        >
          {(props) => (
            <Input
              {...props}
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="0612345678"
            />
          )}
        </Field>

        <Field label="Contact email" error={errors.contactEmail}>
          {(props) => (
            <Input {...props} type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
          )}
        </Field>
      </Panel>

      <Panel title="Announcement bar" description="A single line across the top of every page.">
        <Field label="Text" error={errors.announcementText}>
          {(props) => (
            <Input
              {...props}
              value={announcementText}
              onChange={(e) => setAnnouncementText(e.target.value)}
              placeholder="Free delivery in Tangier this week"
            />
          )}
        </Field>

        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={announcementActive}
            onChange={(e) => setAnnouncementActive(e.target.checked)}
            className="h-4 w-4 accent-[color:var(--color-ink)]"
          />
          <span className="text-sm">Show the announcement bar</span>
        </label>
      </Panel>

      <Panel title="Inventory">
        <Field label="Low stock threshold" error={errors.lowStockThreshold} hint="Flags products at or below this count">
          {(props) => (
            <Input
              {...props}
              type="number"
              min={0}
              value={lowStockThreshold}
              onChange={(e) => setLowStockThreshold(Number(e.target.value))}
              className="max-w-32"
            />
          )}
        </Field>
      </Panel>

      <button onClick={save} disabled={pending} className="btn-solid type-label px-8 py-4">
        {pending ? <><Spinner /> Saving</> : 'Save settings'}
      </button>

      <Panel
        title="Administrators"
        description="An invitation creates an account with no privileges. Promote it in Supabase → SQL Editor with: update public.profiles set is_admin = true where email = '…'"
      >
        <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
          <div className="flex-1">
            <Field label="Invite by email">
              {(props) => (
                <Input
                  {...props}
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="colleague@example.com"
                />
              )}
            </Field>
          </div>
          <button
            onClick={invite}
            disabled={pending || !inviteEmail}
            className="btn-outline type-label px-6 py-3.5"
          >
            Send invitation
          </button>
        </div>
      </Panel>
    </div>
  )
}

function Panel({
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
          <p className="type-caption mt-2 text-[color:var(--color-ink-muted)] max-w-[64ch]">
            {description}
          </p>
        )}
      </div>
      {children}
    </section>
  )
}
