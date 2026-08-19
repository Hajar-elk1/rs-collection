'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Field, Input } from '@/components/ui/field'
import { Spinner } from '@/components/ui/states'

/**
 * Sign-in runs in the browser so @supabase/ssr writes the session cookie
 * correctly, then the server re-checks is_admin on /admin. Signing in and
 * being an administrator are two separate things, and the server decides
 * the second one.
 */
export function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setPending(true)
    setError(null)

    const supabase = createClient()
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (signInError || !data.user) {
      // Deliberately generic: never confirm whether an address exists.
      setError('Those credentials are not valid.')
      setPending(false)
      return
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('is_admin')
      .eq('id', data.user.id)
      .maybeSingle<{ is_admin: boolean }>()

    if (!profile?.is_admin) {
      await supabase.auth.signOut()
      setError('This account does not have administrator access.')
      setPending(false)
      return
    }

    router.replace('/admin')
    router.refresh()
  }

  return (
    <form onSubmit={onSubmit} className="space-y-7" noValidate>
      <Field label="Email">
        {(props) => (
          <Input
            {...props}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
          />
        )}
      </Field>

      <Field label="Password">
        {(props) => (
          <Input
            {...props}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        )}
      </Field>

      <button type="submit" disabled={pending} className="btn-solid type-label w-full py-4">
        {pending ? <><Spinner /> Signing in</> : 'Sign in'}
      </button>

      {error && (
        <p role="alert" className="type-caption text-[color:var(--color-accent)]">{error}</p>
      )}
    </form>
  )
}
