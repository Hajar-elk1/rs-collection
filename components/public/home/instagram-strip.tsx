import Image from 'next/image'
// lucide-react v1 removed brand icons for trademark reasons. AtSign reads as
// a social handle and sits beside the word "Instagram", which is nominative
// use and safe. Don't redraw the logo.
import { AtSign } from 'lucide-react'
import { Reveal } from '@/components/motion/reveal'

/**
 * A static grid that links out, not an embed. The official Instagram embed
 * script costs several hundred kilobytes and third-party requests, which is
 * a bad trade on a page whose visitors arrived from Instagram already.
 */
export function InstagramStrip({
  handle, url, images,
}: {
  handle: string
  url: string | null
  images: string[]
}) {
  if (!url) return null

  return (
    <section className="section-y border-t border-[color:var(--color-line)]">
      <div className="shell">
        <Reveal className="flex items-end justify-between gap-6 mb-8">
          <div>
            <p className="type-label text-[color:var(--color-ink-faint)]">Follow</p>
            <h2 className="type-display-m mt-4">{handle}</h2>
          </div>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="type-label link-rule inline-flex items-center gap-2 pb-2"
          >
            <AtSign size={13} strokeWidth={1.5} aria-hidden />
            Open Instagram
          </a>
        </Reveal>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {images.map((src, index) => (
            <a
              key={src}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="frame group aspect-square"
              aria-label={`View ${handle} on Instagram`}
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                quality={70}
                loading="lazy"
                className="frame-zoom object-cover"
              />
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
