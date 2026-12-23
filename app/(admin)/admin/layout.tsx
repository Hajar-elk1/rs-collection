import type { Metadata } from 'next'
import { AdminSidebar } from '@/components/admin/admin-sidebar'
import { ToastProvider } from '@/components/ui/toast'
import { MotionProvider } from '@/components/motion/motion-provider'
import { requireAdmin } from '@/lib/auth/require-admin'
import { site } from '@/lib/site'
import { getDashboardStats } from '@/lib/data/stats'

/** Never cached, never prerendered, never indexed. */
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s — Admin' },
  robots: { index: false, follow: false, nocache: true },
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  /**
   * THE GATE.
   *
   * proxy.ts already redirected anonymous visitors, but that is a network
   * convenience and Next.js middleware has had bypass vulnerabilities. This
   * validates the JWT signature and reads is_admin from the database. Every
   * Server Action repeats the check independently.
   */
  const session = await requireAdmin()
  const stats = await getDashboardStats()

  return (
    <MotionProvider>
      <ToastProvider>
        <div className="flex min-h-screen bg-[color:var(--color-paper)]">
          <AdminSidebar brandName={site.name} email={session.email} pending={stats.pending_orders} />
          <div className="flex-1 min-w-0 pb-20 lg:pb-0">{children}</div>
        </div>
      </ToastProvider>
    </MotionProvider>
  )
}
