import type { Metadata } from 'next'
import Image from 'next/image'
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
    <main className="grid min-h-screen bg-[color:var(--color-paper)] lg:grid-cols-[1.1fr_1fr]">
      {/* the campaign, on the side of the house */}
      <div className="relative hidden overflow-hidden bg-[color:var(--color-ink)] lg:block">
        <Image
          src="/media/collections/drop-01.jpg"
          alt=""
          fill
          priority
          sizes="55vw"
          className="object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[color:var(--color-ink)] via-transparent to-[color:var(--color-ink)]/40" />
        <div className="absolute inset-x-0 top-0 flex justify-between p-8 type-label text-[color:var(--color-paper)]/80">
          <span>{site.name}</span>
          <span>Back office</span>
        </div>
        <div className="absolute inset-x-0 bottom-0 p-8 text-[color:var(--color-paper)]">
          <p className="type-mega text-[7.5vw] leading-[0.82]">
            Cut once<span className="text-[color:var(--color-accent-soft)]">.</span>
          </p>
          <p className="type-aside mt-4 max-w-[30ch] text-xl text-[color:var(--color-paper)]/75">
            Orders, pieces and drops, all in one place.
          </p>
        </div>
      </div>

      {/* the form */}
      <div className="flex flex-col px-6 py-8 sm:px-12 lg:px-16">
        <p className="type-label tracking-[0.28em] lg:invisible">{site.name}</p>
        <div className="my-auto w-full max-w-sm py-12">
          <p className="type-label text-[color:var(--color-ink-faint)]">Administrator access</p>
          <h1 className="type-shout mt-4 text-[clamp(2.8rem,5vw,4rem)] leading-[0.88]">
            Welcome
            <br />
            back<span className="text-[color:var(--color-accent)]">.</span>
          </h1>
          <p className="mt-4 text-[color:var(--color-ink-muted)]">Sign in to run the shop.</p>

          <div className="mt-10">
            <LoginForm />
          </div>
        </div>
        <p className="type-caption text-[color:var(--color-ink-faint)]">
          Forgot your password? Reset it in Supabase under Authentication → Users.
        </p>
      </div>
    </main>
  )
}
