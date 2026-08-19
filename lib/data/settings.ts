import 'server-only'
import { unstable_cache } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createPublicClient } from '@/lib/supabase/public'
import { tags } from '@/lib/cache-tags'
import { site } from '@/lib/site'
import type { SettingsRow } from '@/types'

export interface PublicSettings {
  brandName: string
  tagline: string | null
  whatsappNumber: string
  instagramUrl: string | null
  announcementText: string | null
  announcementActive: boolean
}

/**
 * Read through the cookieless client so the whole storefront stays static.
 * Anon can only select the handful of non-sensitive columns granted in
 * 0005_rls_policies.sql — never contact_email or low_stock_threshold.
 *
 * Every field falls back to an environment variable, so the site works
 * before you ever open /admin/settings.
 */
export const getPublicSettings = unstable_cache(
  async (): Promise<PublicSettings> => {
    const supabase = createPublicClient()
    const { data } = await supabase
      .from('settings')
      .select('brand_name, tagline, whatsapp_number, instagram_url, announcement_text, announcement_active')
      .eq('id', 1)
      .maybeSingle()

    return {
      brandName: data?.brand_name || site.name,
      tagline: data?.tagline ?? null,
      whatsappNumber: data?.whatsapp_number || site.whatsapp,
      instagramUrl: data?.instagram_url || site.instagram || null,
      announcementText: data?.announcement_text ?? null,
      announcementActive: Boolean(data?.announcement_active && data?.announcement_text),
    }
  },
  ['public-settings'],
  { tags: [tags.settings], revalidate: 300 },
)

/** Admin-only: the full row, including fields anon cannot select. */
export async function getSettings(): Promise<SettingsRow | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('settings').select('*').eq('id', 1).maybeSingle<SettingsRow>()
  return data ?? null
}

/** Admin-configured number wins; the environment variable is the fallback. */
export async function getWhatsAppNumber(): Promise<string> {
  const settings = await getPublicSettings()
  return settings.whatsappNumber
}
