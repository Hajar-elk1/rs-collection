import 'server-only'

/**
 * In-memory sliding-window limiter.
 *
 * Honest about its limits: this is per-instance, so on Vercel it resets on
 * cold start and does not coordinate across regions. It stops casual abuse
 * and accidental double-submits, which is what a brand at this scale
 * actually faces. If order spam ever becomes a real problem, swap the two
 * functions below for Upstash Redis — nothing else in the codebase changes.
 */
const buckets = new Map<string, number[]>()

const WINDOW_MS = 60_000
const MAX_PER_WINDOW = 5

export function checkRateLimit(key: string): boolean {
  const now = Date.now()
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < WINDOW_MS)

  if (hits.length >= MAX_PER_WINDOW) {
    buckets.set(key, hits)
    return false
  }

  hits.push(now)
  buckets.set(key, hits)

  // Opportunistic cleanup so the map cannot grow unbounded.
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) {
      if (v.every((t) => now - t >= WINDOW_MS)) buckets.delete(k)
    }
  }
  return true
}

/** Best-effort client identifier from proxy headers. */
export function clientKey(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for')
  const ip = forwarded?.split(',')[0]?.trim() || headers.get('x-real-ip') || 'unknown'
  return `order:${ip}`
}
