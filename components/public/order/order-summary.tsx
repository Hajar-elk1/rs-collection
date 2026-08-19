import Image from 'next/image'
import { formatPrice } from '@/lib/format'
import { imageUrlOrPlaceholder } from '@/lib/storage/image-path'

export function OrderSummary({
  productName, collectionName, imagePath, size, color, quantity, unitPriceCents, currency,
}: {
  productName: string
  collectionName?: string | null
  imagePath: string | null
  size: string
  color: string
  quantity: number
  unitPriceCents: number
  currency: string
}) {
  const total = unitPriceCents * quantity

  return (
    <aside className="border border-[color:var(--color-line)] p-5 md:p-7">
      <p className="type-label text-[color:var(--color-ink-faint)]">Your order</p>

      <div className="mt-6 flex gap-4">
        <div className="frame relative h-28 w-[5.5rem] shrink-0">
          <Image
            src={imageUrlOrPlaceholder(imagePath)}
            alt=""
            fill
            sizes="88px"
            quality={70}
            className="object-cover"
          />
        </div>

        <div className="min-w-0">
          <h2 className="type-caption">{productName}</h2>
          {collectionName && (
            <p className="type-label mt-1.5 text-[color:var(--color-ink-faint)]">{collectionName}</p>
          )}
          <dl className="mt-3 space-y-1 type-caption text-[color:var(--color-ink-muted)]">
            <div className="flex gap-2">
              <dt className="sr-only">Colour</dt>
              <dd>{color}</dd>
              <span aria-hidden>·</span>
              <dt className="sr-only">Size</dt>
              <dd>{size}</dd>
              <span aria-hidden>·</span>
              <dt className="sr-only">Quantity</dt>
              <dd>×{quantity}</dd>
            </div>
          </dl>
        </div>
      </div>

      <dl className="mt-7 pt-5 border-t border-[color:var(--color-line)] space-y-2.5">
        <Row label="Unit price" value={formatPrice(unitPriceCents, currency)} />
        <Row label="Quantity" value={String(quantity)} />
        <Row label="Delivery" value="Confirmed on WhatsApp" muted />
        <div className="pt-3 mt-3 border-t border-[color:var(--color-line)] flex justify-between items-baseline">
          <dt className="type-label">Total</dt>
          <dd className="type-body-l tabular-nums">{formatPrice(total, currency)}</dd>
        </div>
      </dl>

      <p className="type-caption mt-6 text-[color:var(--color-ink-faint)]">
        Nothing is charged now. We confirm the order and delivery cost with
        you on WhatsApp before anything ships.
      </p>
    </aside>
  )
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex justify-between gap-4 type-caption">
      <dt className="text-[color:var(--color-ink-muted)]">{label}</dt>
      <dd className={muted ? 'text-[color:var(--color-ink-faint)]' : 'tabular-nums'}>{value}</dd>
    </div>
  )
}
