import type { Metadata } from 'next'
import Image from 'next/image'
import { Reveal } from '@/components/motion/reveal'
import { getPublicSettings } from '@/lib/data/settings'
import { absoluteUrl } from '@/lib/site'

export const metadata: Metadata = {
  title: 'About',
  description: 'How we make things, and why we release them in drops.',
  alternates: { canonical: absoluteUrl('/about') },
}

export default async function AboutPage() {
  const settings = await getPublicSettings()

  return (
    <div className="shell section-y">
      <div className="rail max-w-4xl">
        <span className="rail-index">About</span>

        <Reveal>
          <h1 className="type-display-l max-w-[14ch]">Small runs, made properly</h1>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="frame aspect-[16/9] mt-14">
            <Image
              src="/media/editorial/about.jpg"
              alt=""
              fill
              sizes="(max-width: 1024px) 100vw, 900px"
              className="object-cover"
            />
          </div>
        </Reveal>

        <div className="mt-14 grid md:grid-cols-2 gap-10 md:gap-16">
          <Reveal>
            <p className="type-body-l">
              {settings.brandName} started on Instagram, and in a sense it still
              lives there. We post a piece, people ask for it, we make it.
              This site exists so that asking is easier.
            </p>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="space-y-6 text-[color:var(--color-ink-muted)]">
              <p>
                Every release is a drop: a fixed quantity, cut once, in one
                production run. We don&apos;t restock. That constraint is
                deliberate — it lets us use better fabric than the volume
                would normally justify, and it means you won&apos;t see the
                piece on everyone.
              </p>
              <p>
                Photography on this site is the actual garment, shot as it
                arrives from production. What you see is what ships.
              </p>
              <p>
                There is no checkout and no card form. You place an order, we
                confirm it on WhatsApp, and we agree delivery from there.
                It&apos;s slower than a payment gateway and considerably more
                human.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  )
}
