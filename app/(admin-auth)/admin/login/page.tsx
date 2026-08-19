import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { LoginForm } from './login-form'
import { getAdminSession } from '@/lib/auth/require-admin'
import { site } from '@/lib/site'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Sign in',
  robots: { index: false, follow: false },
}

export default async function AdminLoginPage() {
  // Already signed in and authorised? Don't show the form.
  const session = await getAdminSession()
  if (session) redirect('/admin')

  return (
    <main className="min-h-screen grid place-items-center px-6 bg-[color:var(--color-paper)]">
      <div className="w-full max-w-sm">
        <p className="type-label tracking-[0.28em]">{site.name}</p>
        <h1 className="type-display-m mt-6">Sign in</h1>
        <p className="type-caption mt-3 text-[color:var(--color-ink-muted)]">
          Administrator access only.
        </p>

        <div className="mt-10">
          <LoginForm />
        </div>
      </div>
    </main>
  )
}
