import { site } from './site'

/**
 * Money is stored as integer centimes everywhere. It is converted to a
 * decimal exactly once, here, at the moment of display.
 */
export function formatPrice(cents: number, currency: string = site.currency): string {
  return new Intl.NumberFormat(site.locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(cents / 100)
}

/** Compact form for admin tables where column width matters. */
export function formatPriceShort(cents: number): string {
  return `${new Intl.NumberFormat(site.locale, {
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(cents / 100)} ${site.currency}`
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat(site.locale, {
    day: '2-digit', month: 'short', year: 'numeric',
  }).format(new Date(iso))
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat(site.locale, {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(iso))
}

export function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.round(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours} h ago`
  const days = Math.round(hours / 24)
  if (days < 30) return `${days} d ago`
  return formatDate(iso)
}

/** Strips everything but digits. WhatsApp click-to-chat needs bare digits. */
export function normalisePhone(input: string): string {
  return input.replace(/\D/g, '')
}

export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}
