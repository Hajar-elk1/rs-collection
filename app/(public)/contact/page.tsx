import type { Metadata } from 'next'
// lucide-react v1 removed brand icons for trademark reasons. AtSign reads as
// a social handle and sits beside the word "Instagram", which is nominative
// use and safe. Don't redraw the logo.
import { AtSign, MessageCircle } from 'lucide-react'
import { getPublicSettings, getWhatsAppNumber } from '@/lib/data/settings'
import { whatsappLink } from '@/lib/whatsapp'
import { absoluteUrl } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Reach us on WhatsApp or Instagram.',
  alternates: { canonical: absoluteUrl('/contact') },
}

export default async function ContactPage() {
  const [settings, whatsappNumber] = await Promise.all([
    getPublicSettings(),
    getWhatsAppNumber(),
  ])

  const waHref = whatsappNumber
    ? whatsappLink(whatsappNumber, `Hello ${settings.brandName}, I have a question.`)
    : null

  return (
    <div className="shell section-y">
      <div className="rail max-w-2xl">
        <span className="rail-index">Contact</span>

        <h1 className="type-display-l">Talk to us</h1>
        <p className="type-body-l mt-6 text-[color:var(--color-ink-muted)]">
          Sizing questions, order status, or something that went wrong —
          WhatsApp is the fastest way to reach a person.
        </p>

        <div className="mt-14 divide-y divide-[color:var(--color-line)] border-t border-b border-[color:var(--color-line)]">
          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-6 py-7"
            >
              <div>
                <p className="type-label text-[color:var(--color-ink-faint)]">WhatsApp</p>
                <p className="type-heading mt-2">Message us directly</p>
              </div>
              <MessageCircle
                size={20}
                strokeWidth={1.25}
                className="shrink-0 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden
              />
            </a>
          )}

          {settings.instagramUrl && (
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-6 py-7"
            >
              <div>
                <p className="type-label text-[color:var(--color-ink-faint)]">Instagram</p>
                <p className="type-heading mt-2">See the latest drops</p>
              </div>
              <AtSign
                size={20}
                strokeWidth={1.25}
                className="shrink-0 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden
              />
            </a>
          )}
        </div>

        <p className="type-caption mt-10 text-[color:var(--color-ink-faint)]">
          We usually reply within a few hours during the day.
        </p>
      </div>
    </div>
  )
}
