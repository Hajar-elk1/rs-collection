import type { Metadata } from 'next'
import { getPublicSettings } from '@/lib/data/settings'
import { absoluteUrl, site } from '@/lib/site'
import { whatsappLink } from '@/lib/whatsapp'
import { Statement } from '@/components/public/home/statement'
import { AboutClose, AboutHero, OpeningImage, Rules, Studio } from '@/components/public/about/about-parts'

export const metadata: Metadata = {
  title: 'About',
  description: 'How we make things, and why we release them in drops.',
  alternates: { canonical: absoluteUrl('/about') },
}

export default async function AboutPage() {
  const settings = await getPublicSettings()
  const brand = settings.brandName

  return (
    <>
      <AboutHero
        facts={[
          ['Released as', 'Drops'],
          ['Restocks', 'Never'],
          ['Orders', 'On WhatsApp'],
          ['Accounts', 'None needed'],
        ]}
      />

      <OpeningImage src="/media/editorial/about.jpg" caption="Every piece is shot as it arrives from production." />

      <Statement
        index="( 01 ) Where it started"
        text={`${brand} started on Instagram [0] and in a sense it still lives there. We post a piece, people ask for it [1] we make it. This site exists so that asking is easier [2]`}
        images={['/media/film/frame-01.jpg', '/media/editorial/editorial-01.jpg', '/media/collections/drop-01.jpg']}
        aside="No seasons, no restocks, no warehouse."
      />

      <Rules
        rules={[
          {
            title: 'Cut once.',
            text: "Every release is a drop: a fixed quantity, cut once, in one production run. We don't restock. That constraint is deliberate. It lets us use better fabric than the volume would normally justify, and it means you won't see the piece on everyone.",
            image: '/media/collections/drop-01.jpg',
          },
          {
            title: 'What you see ships.',
            text: 'Photography on this site is the actual garment, shot as it arrives from production. What you see is what ships.',
            image: '/media/editorial/editorial-01.jpg',
          },
          {
            title: 'A message, not a checkout.',
            text: "There is no checkout and no card form. You place an order, we confirm it on WhatsApp, and we agree delivery from there. It's slower than a payment gateway and considerably more human.",
            image: '/media/film/frame-02.jpg',
          },
        ]}
      />

      <Studio
        images={['/media/looks/coat-ivory.webp', '/media/film/frame-01.jpg', '/media/looks/coat-herringbone.webp']}
        caption="Made in small numbers, released when it is ready, and answered by a person."
      />

      <AboutClose whatsapp={site.whatsapp ? whatsappLink(site.whatsapp, `Hello ${brand}, I have a question.`) : undefined} />
    </>
  )
}
