import Image from 'next/image'
import { Reveal } from '@/components/motion/reveal'

/**
 * Shown in place of an empty list while the first drop is being prepared.
 * An announcement, not an apology: the campaign image and a way to follow.
 */
export function DropTeaser({ instagramUrl }: { instagramUrl: string | null }) {
  return (
    <div className="grid items-center gap-10 md:grid-cols-12 md:gap-12">
      <Reveal className="md:col-span-7">
        <div className="frame group relative aspect-[4/5] md:aspect-[5/4]">
          <Image src="/media/collections/drop-01.jpg" alt="Drop 01, the campaign" fill sizes="(max-width: 768px) 100vw, 58vw" className="frame-zoom object-cover object-[50%_35%]" />
        </div>
      </Reveal>
      <Reveal delay={0.1} className="md:col-span-5">
        <p className="type-label text-[color:var(--color-accent)]">01 &nbsp;<span className="text-[color:var(--color-ink-faint)]">In preparation</span></p>
        <h2 className="type-shout mt-4">Drop 01</h2>
        <p className="mt-5 max-w-[38ch] text-[color:var(--color-ink-muted)]">
          The first drop is being prepared: a short run, cut in a single production and not repeated. When it lands, every piece will be here.
        </p>
        {instagramUrl && (
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-solid type-label mt-8"
          >
            Follow to see it first ↗
          </a>
        )}
      </Reveal>
    </div>
  )
}
