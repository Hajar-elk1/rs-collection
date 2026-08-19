import Image from 'next/image'
import Link from 'next/link'
import { Reveal } from '@/components/motion/reveal'
import { Parallax } from '@/components/motion/parallax'

/**
 * The asymmetric slab: image across seven columns, copy in four, offset
 * vertically. Deliberately breaks the grid — a symmetrical two-up is what
 * every template does.
 */
export function EditorialSplit({
  eyebrow, title, body, imageSrc, href, hrefLabel, flip = false,
}: {
  eyebrow: string
  title: string
  body: string
  imageSrc: string
  href: string
  hrefLabel: string
  flip?: boolean
}) {
  return (
    <section className="shell section-y">
      <div className="grid md:grid-cols-12 gap-8 md:gap-12 items-center">
        <Reveal className={flip ? 'md:col-span-7 md:col-start-6 md:order-2' : 'md:col-span-7'}>
          <Parallax className="frame aspect-[4/5] md:aspect-[3/4]" distance={28}>
            <Image
              src={imageSrc}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 58vw"
              quality={80}
              className="object-cover"
            />
          </Parallax>
        </Reveal>

        <Reveal
          delay={0.1}
          className={flip ? 'md:col-span-4 md:col-start-1 md:row-start-1 md:order-1' : 'md:col-span-4 md:col-start-9'}
        >
          <p className="type-label text-[color:var(--color-ink-faint)]">{eyebrow}</p>
          <h2 className="type-display-m mt-5">{title}</h2>
          <p className="mt-5 text-[color:var(--color-ink-muted)] max-w-[40ch]">{body}</p>
          <Link href={href} className="type-label link-rule mt-8 inline-block">
            {hrefLabel}
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
