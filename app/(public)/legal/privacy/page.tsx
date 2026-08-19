import type { Metadata } from 'next'
import { getPublicSettings } from '@/lib/data/settings'
import { absoluteUrl } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'What we collect when you order, and what we do with it.',
  alternates: { canonical: absoluteUrl('/legal/privacy') },
}

export default async function PrivacyPage() {
  const settings = await getPublicSettings()

  return (
    <div className="shell section-y">
      <div className="rail max-w-2xl">
        <span className="rail-index">Legal</span>
        <h1 className="type-display-l">Privacy</h1>

        <div className="mt-12 space-y-10 text-[color:var(--color-ink-muted)]">
          <Section title="What we collect">
            Only what a delivery needs: your name, phone number, WhatsApp
            number, city and address, plus the piece, size, colour and
            quantity you ordered, and any note you add.
          </Section>

          <Section title="What we don't collect">
            No account, no password, no payment details. There is no customer
            login on this site, so there is nothing to breach. We do not use
            advertising trackers.
          </Section>

          <Section title="Who can see it">
            Your order details are visible to {settings.brandName} staff only.
            They are stored in a database where public access is blocked at
            the row level — a visitor to this site cannot read any order,
            including their own, through the public interface.
          </Section>

          <Section title="Your order link">
            The confirmation page shows the order number, the pieces and the
            total. It deliberately does not show your name, phone number or
            address, so the link is safe to screenshot. It stops working after
            30 days.
          </Section>

          <Section title="How long we keep it">
            Order records are kept as long as needed for delivery, returns and
            accounting. Ask us on WhatsApp to delete yours and we will.
          </Section>

          <Section title="Contact">
            Any question about your data: message us on WhatsApp or Instagram.
          </Section>
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="type-label text-[color:var(--color-ink)]">{title}</h2>
      <p className="mt-3 max-w-[62ch]">{children}</p>
    </section>
  )
}
