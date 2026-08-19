import dns from 'node:dns'
import type { NextConfig } from 'next'

// Prefer IPv4 where both are available — harmless in general, and this
// network's DNS64/NAT64 setup means Node otherwise tends to pick an IPv6
// address for hosts that also have a perfectly good IPv4 one.
dns.setDefaultResultOrder('ipv4first')

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined

const nextConfig: NextConfig = {
  reactStrictMode: true,

  // An unrelated lockfile sitting in the user's home directory makes
  // Turbopack misdetect the workspace root as that parent folder instead of
  // this project — which silently breaks the image optimizer's remote-host
  // allowlist below (every Supabase-hosted image gets rejected). Pinning
  // this explicitly is the fix Next.js itself recommends for that warning.
  turbopack: {
    root: __dirname,
  },

  images: {
    // Supabase Storage public objects are served from <project>.supabase.co
    remotePatterns: supabaseHost
      ? [{ protocol: 'https', hostname: supabaseHost, pathname: '/storage/v1/object/public/**' }]
      : [],
    formats: ['image/avif', 'image/webp'],
    // Explicit list is required in Next 16 — arbitrary ?q= values are rejected.
    qualities: [60, 75, 90],
    // This network's resolver hands out NAT64 addresses for Supabase's
    // (Cloudflare-fronted) storage host alongside its real IPv4 ones. Next's
    // image optimizer sees the NAT64 address, misreads it as a private/local
    // IP, and silently 400s — even though remotePatterns above already
    // restricts fetches to this one trusted host. Safe here specifically
    // because that allowlist, not this flag, is what keeps the fetch scoped.
    dangerouslyAllowLocalIP: true,
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      {
        // Never let a proxy or CDN cache an admin response.
        source: '/admin/:path*',
        headers: [{ key: 'Cache-Control', value: 'no-store, must-revalidate' }],
      },
    ]
  },
}

export default nextConfig
