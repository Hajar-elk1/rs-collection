import Link from 'next/link'
import { site } from '@/lib/site'
import { whatsappLink } from '@/lib/whatsapp'
import { FitWordmark } from '@/components/public/fit-wordmark'
import { Ticker } from '@/components/public/ticker'

/** The promises in the ticker. Each one is a fact about how the shop works. */
const PROMISES = [
  'Limited runs',
  'Released as drops',
  'Order on WhatsApp',
  'No account needed',
  'Photographed as it arrives',
  'When it is gone, it is gone',
]

export function Footer({
  brandName, instagramUrl, whatsappNumber,
}: {
  brandName: string
  instagramUrl: string | null
  whatsappNumber: string
}) {
  const year = new Date().getFullYear()
  const waHref = whatsappNumber
    ? whatsappLink(whatsappNumber, `Hello ${brandName}, I have a question.`)
    : null

  return (
    <footer className="mt-24">
      <Ticker items={PROMISES} className="border-[color:var(--color-ink)] bg-[color:var(--color-ink)] text-[color:var(--color-paper)]" />

      <div className="bg-[color:var(--color-accent)] text-[color:var(--color-paper)]">
        <div className="shell pt-16 md:pt-24">
          <div className="grid grid-cols-2 gap-10 md:grid-cols-12 md:gap-8">
            <div className="col-span-2 md:col-span-5">
              <p className="type-label text-white/55">( First look )</p>
              <p className="type-shout-s mt-5 max-w-[14ch]">First look at every drop.</p>
              <p className="mt-4 max-w-[36ch] text-white/70">
                New pieces go up on Instagram first. Follow along, or message us and we&apos;ll tell you when the next drop lands.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="type-label inline-flex items-center gap-2 bg-[color:var(--color-paper)] px-6 py-3.5 text-[color:var(--color-ink)] transition-colors duration-300 hover:bg-[color:var(--color-ink)] hover:text-[color:var(--color-paper)]"
                  >
                    Follow on Instagram ↗
                  </a>
                )}
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="type-label inline-flex items-center gap-2 border border-white/40 px-6 py-3.5 transition-colors duration-300 hover:border-[color:var(--color-paper)] hover:bg-[color:var(--color-paper)] hover:text-[color:var(--color-ink)]"
                  >
                    Message on WhatsApp ↗
                  </a>
                )}
              </div>
            </div>

            <FooterColumn title="( Shop )" className="md:col-start-7">
              <FooterLink href="/collections">All collections</FooterLink>
              <FooterLink href="/collections?filter=new">New arrivals</FooterLink>
            </FooterColumn>

            <FooterColumn title="( House )">
              <FooterLink href="/about">About</FooterLink>
              <FooterLink href="/contact">Contact</FooterLink>
              <FooterLink href="/legal/privacy">Privacy</FooterLink>
            </FooterColumn>

            <FooterColumn title="( Reach us )">
              {instagramUrl && (
                <li>
                  <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="type-caption link-rule">
                    Instagram
                  </a>
                </li>
              )}
              {waHref && (
                <li>
                  <a href={waHref} target="_blank" rel="noopener noreferrer" className="type-caption link-rule">
                    WhatsApp
                  </a>
                </li>
              )}
            </FooterColumn>
          </div>

          <FitWordmark text={brandName} className="mt-16 md:mt-24" />

          <div className="mt-4 flex flex-col justify-between gap-3 border-t border-white/20 py-6 sm:flex-row">
            <p className="type-caption text-white/55">
              © {year} {brandName}. All rights reserved.
            </p>
            <p className="type-caption text-white/55">{site.url.replace(/^https?:\/\//, '')}</p>
          </div>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`md:col-span-2 ${className}`}>
      <p className="type-label text-white/55">{title}</p>
      <ul className="mt-5 space-y-3">{children}</ul>
    </div>
  )
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="type-caption link-rule">{children}</Link>
    </li>
  )
}
