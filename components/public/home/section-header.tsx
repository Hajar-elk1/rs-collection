import Link from 'next/link'
import { Reveal } from '@/components/motion/reveal'

export function SectionHeader({
  index, eyebrow, title, href, hrefLabel,
}: {
  index?: string
  eyebrow?: string
  title: string
  href?: string
  hrefLabel?: string
}) {
  return (
    <Reveal className="flex items-end justify-between gap-6 mb-10 md:mb-14">
      <div>
        {(index || eyebrow) && (
          <p className="type-label text-[color:var(--color-ink-faint)]">
            {index && <span className="mr-3">{index}</span>}
            {eyebrow}
          </p>
        )}
        <h2 className="type-display-m mt-4">{title}</h2>
      </div>

      {href && hrefLabel && (
        <Link href={href} className="type-label link-rule shrink-0 pb-2 hidden sm:inline-block">
          {hrefLabel}
        </Link>
      )}
    </Reveal>
  )
}
