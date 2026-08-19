'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { assertAdmin } from '@/lib/auth/require-admin'
import { adminInviteSchema, settingsSchema } from '@/lib/validation/settings.schema'
import { fail, logServerError, ok } from '@/lib/errors'
import { tags } from '@/lib/cache-tags'
import { site } from '@/lib/site'
import type { ActionResult } from '@/types'

function fieldErrorsFrom(issues: { path: PropertyKey[]; message: string }[]) {
  const fieldErrors: Record<string, string[]> = {}
  for (const issue of issues) {
    const key = issue.path.map(String).join('.') || 'form'
    ;(fieldErrors[key] ??= []).push(issue.message)
  }
  return fieldErrors
}

export async function updateSettingsAction(raw: unknown): Promise<ActionResult<null>> {
  try {
    await assertAdmin()

    const parsed = settingsSchema.safeParse(raw)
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
      .from('settings')
      .update({
        brand_name: v.brandName,
        tagline: v.tagline || null,
        whatsapp_number: v.whatsappNumber || null,
        instagram_url: v.instagramUrl || null,
        contact_email: v.contactEmail || null,
        announcement_text: v.announcementText || null,
        announcement_active: v.announcementActive,
        low_stock_threshold: v.lowStockThreshold,
      })
      .eq('id', 1)

    if (error) return fail(error.message)

    revalidateTag(tags.settings, 'max')
    revalidatePath('/', 'layout')
    return ok(null)
  } catch (error) {
    logServerError('updateSettings', error)
    return fail(error)
  }
}

/**
 * The only use of the service-role key in the entire application, and
 * assertAdmin() runs before the key is ever loaded.
 *
 * An invited user arrives with is_admin = false. You still have to promote
 * them explicitly — an invitation is not a promotion.
 */
export async function inviteAdminAction(raw: unknown): Promise<ActionResult<{ email: string }>> {
  try {
    await assertAdmin()

    const parsed = adminInviteSchema.safeParse(raw)
    if (!parsed.success) return fail('Enter a valid email address')

    const admin = createAdminClient()
    const { error } = await admin.auth.admin.inviteUserByEmail(parsed.data.email, {
      redirectTo: `${site.url}/admin/login`,
    })

    if (error) return fail(error.message)
    return ok({ email: parsed.data.email })
  } catch (error) {
    logServerError('inviteAdmin', error)
    return fail(error)
  }
}
