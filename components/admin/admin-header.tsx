import { signOutAction } from '@/actions/auth'

/**
 * Page head for every admin screen: a small kicker, the title set in the
 * house's heavy face, and an optional row of actions on the right.
 */
export function AdminHeader({
  email,
  title,
  kicker,
  children,
}: {
  email: string
  title: string
  kicker?: string
  children?: React.ReactNode
}) {
  return (
    <header className="border-b border-[color:var(--color-line)] bg-[color:var(--color-paper)]">
      <div className="flex h-12 items-center justify-between px-5 lg:px-10 border-b border-[color:var(--color-line)]/60">
        <span className="type-label text-[color:var(--color-ink-faint)]">{kicker ?? 'Back office'}</span>
        <div className="flex items-center gap-5">
          <span className="type-caption text-[color:var(--color-ink-faint)] hidden sm:inline lg:hidden">{email}</span>
          <form action={signOutAction}>
            <button type="submit" className="type-label link-rule">Sign out</button>
          </form>
        </div>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4 px-5 pb-6 pt-7 lg:px-10 lg:pt-9">
        <h1 className="type-shout-s text-[clamp(2rem,4vw,3.25rem)] leading-[0.9]">{title}</h1>
        {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
      </div>
    </header>
  )
}
