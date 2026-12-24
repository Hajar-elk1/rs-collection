/**
 * Brand configuration. Every value is an environment variable so the project
 * carries no hardcoded domain, phone number or brand name.
 */
export const site = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || 'MAISON',
  /** Short house mark ("RS"): its own env var, else the brand name's first word. */
  mark: process.env.NEXT_PUBLIC_BRAND_MARK || (process.env.NEXT_PUBLIC_BRAND_NAME || 'MAISON').split(/\s+/)[0]!,
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '',
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || '',
  orderPrefix: process.env.NEXT_PUBLIC_ORDER_PREFIX || 'BR',
  locale: 'fr-MA',
  currency: 'MAD',
} as const

export function absoluteUrl(path = '/'): string {
  return `${site.url}${path.startsWith('/') ? path : `/${path}`}`
}
