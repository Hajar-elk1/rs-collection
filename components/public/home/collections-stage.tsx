'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRef } from 'react'
import { m, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { FitWordmark } from '@/components/public/fit-wordmark'

export interface StageItem {
  key: string
  name: string
  meta: string
  body: string
  cover: string
  /** atmosphere image shown small beside the cover */
  side: string
  href?: string
  cta: string
}

function Row({ item, i }: { item: StageItem; i: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const bigY = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : 80, reduced ? 0 : -80])
  const smallY = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : 160, reduced ? 0 : -160])
  const flip = i % 2 === 1

  const text = (
    <div className="md:pt-[8vh]">
      <p className="type-label text-[color:var(--color-accent)]">
        {String(i + 1).padStart(2, '0')} &nbsp;<span className="text-[color:var(--color-ink-faint)]">{item.meta}</span>
      </p>
      <h3 className="type-shout-s mt-3">{item.name}</h3>
      <p className="mt-3 max-w-[34ch] text-[color:var(--color-ink-muted)]">{item.body}</p>
      {item.href ? (
        <Link href={item.href} className="type-aside link-rule mt-4 inline-block text-lg">
          {item.cta}
        </Link>
      ) : (
        <p className="type-aside mt-4 text-lg text-[color:var(--color-ink-faint)]">{item.cta}</p>
      )}
    </div>
  )

  return (
    <div ref={ref} className="relative grid grid-cols-12 items-start gap-4 py-10 md:gap-6 md:py-[10vh]">
      <m.div style={{ y: smallY }} className={`frame relative col-span-5 aspect-[4/5] md:col-span-3 ${flip ? 'md:order-3' : ''}`}>
        <Image src={item.side} alt="" fill sizes="(max-width: 768px) 40vw, 22vw" className="object-cover" />
      </m.div>
      <div className={`col-span-7 md:col-span-3 ${flip ? 'md:order-2' : ''}`}>{text}</div>
      <m.div style={{ y: bigY }} className={`col-span-12 md:col-span-6 ${flip ? 'md:order-1' : ''}`}>
        <m.div
          className="frame group relative aspect-[4/5] md:aspect-[5/6]"
          initial={reduced ? false : { clipPath: 'inset(14% 10% 14% 10%)' }}
          whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          viewport={{ once: true, margin: '-15% 0px' }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
        >
          {item.href ? (
            <Link href={item.href} data-cursor="View" aria-label={item.name} className="absolute inset-0 block">
              <Image src={item.cover} alt={item.name} fill sizes="(max-width: 768px) 100vw, 48vw" className="frame-zoom object-cover" />
            </Link>
          ) : (
            <Image src={item.cover} alt={item.name} fill sizes="(max-width: 768px) 100vw, 48vw" className="frame-zoom object-cover" />
          )}
        </m.div>
      </m.div>
    </div>
  )
}

/**
 * A giant word pinned to the top of the screen while the collections scroll
 * up beneath it. The word sits in front, the way a magazine masthead does.
 */
export function CollectionsStage({ items, index }: { items: StageItem[]; index: string }) {
  return (
    <section className="relative">
      <div className="shell">
        <p className="type-label pb-3">{index}</p>
      </div>
      <div className="sticky top-16 z-20 md:top-20 pointer-events-none">
        <div className="shell">
          <FitWordmark text="Collections" className="text-[color:var(--color-ink)] mix-blend-multiply" />
        </div>
      </div>
      <div className="shell relative z-10 -mt-[4vw]">
        {items.map((item, i) => (
          <Row key={item.key} item={item} i={i} />
        ))}
      </div>
    </section>
  )
}
