import { signOutAction } from '@/actions/auth'

export function AdminHeader({ email, title }: { email: string; title: string }) {
  return (
    <header className="h-16 border-b border-[color:var(--color-line)] flex items-center justify-between px-5 lg:px-8 sticky top-0 bg-[color:var(--color-paper)] z-40">
      <h1 className="text-sm font-medium">{title}</h1>

      <div className="flex items-center gap-5">
        <span className="type-caption text-[color:var(--color-ink-faint)] hidden sm:inline">
          {email}
        </span>
        <form action={signOutAction}>
          <button type="submit" className="type-label link-rule">Sign out</button>
        </form>
      </div>
    </header>
  )
}
