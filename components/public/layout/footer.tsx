import Link from 'next/link'
import { site } from '@/lib/site'
import { whatsappLink } from '@/lib/whatsapp'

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
    <footer className="border-t border-[color:var(--color-line)] mt-24">
      <div className="shell py-16 md:py-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 md:gap-8">
          <div className="col-span-2 md:col-span-1">
            <p className="type-display-m">{brandName}</p>
            <p className="type-caption mt-4 text-[color:var(--color-ink-muted)] max-w-[24ch]">
              Ready-to-wear, released in limited drops.
            </p>
          </div>

          <FooterColumn title="Shop">
            <FooterLink href="/collections">All collections</FooterLink>
            <FooterLink href="/collections?filter=new">New arrivals</FooterLink>
          </FooterColumn>

          <FooterColumn title="Brand">
            <FooterLink href="/about">About</FooterLink>
            <FooterLink href="/contact">Contact</FooterLink>
            <FooterLink href="/legal/privacy">Privacy</FooterLink>
          </FooterColumn>

          <FooterColumn title="Reach us">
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

        <div className="mt-16 pt-6 border-t border-[color:var(--color-line)] flex flex-col sm:flex-row gap-3 justify-between">
          <p className="type-caption text-[color:var(--color-ink-faint)]">
            © {year} {brandName}. All rights reserved.
          </p>
          <p className="type-caption text-[color:var(--color-ink-faint)]">
            {site.url.replace(/^https?:\/\//, '')}
          </p>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="type-label text-[color:var(--color-ink-faint)]">{title}</p>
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
