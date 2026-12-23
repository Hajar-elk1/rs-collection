import { AdminHeader } from '@/components/admin/admin-header'
import { SettingsForm } from '@/components/admin/settings-form'
import { requireAdmin } from '@/lib/auth/require-admin'
import { getSettings } from '@/lib/data/settings'
import { site } from '@/lib/site'

export const dynamic = 'force-dynamic'

export default async function AdminSettingsPage() {
  const [session, settings] = await Promise.all([requireAdmin(), getSettings()])

  if (!settings) {
    return (
      <>
        <AdminHeader email={session.email} title="Settings" />
        <div className="p-5 lg:px-10 lg:py-8">
          <div className="border border-[color:var(--color-line)] p-8 max-w-lg">
            <p className="type-label text-[color:var(--color-accent)]">Setup incomplete</p>
            <h2 className="type-heading mt-3">The settings row is missing</h2>
            <p className="type-caption mt-3 text-[color:var(--color-ink-muted)]">
              Run <code>supabase/migrations/0002_tables.sql</code> in the Supabase
              SQL Editor — it inserts the single settings row this page edits.
            </p>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <AdminHeader email={session.email} title="Settings" />
      <div className="p-5 lg:px-10 lg:py-8">
        <SettingsForm settings={settings} envWhatsApp={site.whatsapp} />
      </div>
    </>
  )
}
