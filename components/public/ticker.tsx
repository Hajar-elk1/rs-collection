import { cn } from '@/lib/cn'

/**
 * A slow strip of house promises. The list is rendered twice so the CSS
 * loop (translateX -50%) is seamless. Every line must be literally true.
 */
export function Ticker({ items, className }: { items: string[]; className?: string }) {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0" aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <li key={item} className="flex items-center gap-8 pr-8 type-label whitespace-nowrap">
          {item}
          <span className="inline-block h-1.5 w-1.5 rotate-45 bg-current opacity-60" />
        </li>
      ))}
    </ul>
  )

  return (
    <div className={cn('overflow-hidden py-3.5 border-y', className)}>
      <div className="ticker-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}
