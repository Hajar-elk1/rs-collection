import 'server-only'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { ProfileRow } from '@/types'

export interface AdminSession {
  userId: string
  email: string
  profile: ProfileRow
}

/**
 * The authorization gate. Call this at the top of:
 *   - every admin layout and page
 *   - EVERY admin Server Action, without exception
 *
 * Server Actions are directly-invokable HTTP endpoints. A check in the
 * layout does not protect them.
 */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession()
  if (!session) redirect('/admin/login')
  return session
}

/** Non-redirecting variant, for Server Actions that return a result object. */
export async function getAdminSession(): Promise<AdminSession | null> {
  const supabase = await createClient()

  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims()
  const userId = claimsData?.claims?.sub
  if (claimsError || !userId) return null

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle<ProfileRow>()

  if (profileError || !profile?.is_admin) return null

  return { userId, email: profile.email, profile }
}

/** Guard for Server Actions. Throws a caught, message-safe error. */
export async function assertAdmin(): Promise<AdminSession> {
  const session = await getAdminSession()
  if (!session) {
    throw new Error('NOT_AUTHORIZED')
  }
  return session
}
