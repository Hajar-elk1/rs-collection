import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { OrderForm } from '@/components/public/order/order-form'
import { OrderSummary } from '@/components/public/order/order-summary'
import { getOrderableProduct } from '@/lib/data/products'
import { noIndex } from '@/lib/seo/metadata'

/**
 * Dynamic, never cached: this page reads live stock, and a stale render
 * would let someone order a variant that sold out ten minutes ago.
 */
export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Place your order', ...noIndex }

export default async function OrderPage({
  params, searchParams,
}: {
  params: Promise<{ productId: string }>
  searchParams: Promise<{ variant?: string; qty?: string }>
}) {
  const [{ productId }, query] = await Promise.all([params, searchParams])

  const product = await getOrderableProduct(productId)
  if (!product) notFound()

  const variant = product.variants.find((v) => v.id === query.variant && v.is_active)
  if (!variant) {
    return <SelectionExpired slug={product.slug} />
  }

  const requested = Number.parseInt(query.qty ?? '1', 10)
  const quantity = Number.isFinite(requested) ? Math.min(Math.max(requested, 1), 20) : 1

  if (variant.stock < quantity) {
    return <SelectionExpired slug={product.slug} soldOut />
  }

  const unitPrice = product.price_cents + variant.price_delta_cents

  return (
    <div className="shell pt-8 pb-24">
      <nav aria-label="Breadcrumb" className="type-label text-[color:var(--color-ink-faint)] mb-8">
        <Link href={`/products/${product.slug}`} className="link-rule">
          Back to {product.name}
        </Link>
      </nav>

      <div className="rail">
        <span className="rail-index">Order</span>
        <h1 className="type-display-m">Your details</h1>
        <p className="mt-4 text-[color:var(--color-ink-muted)] max-w-[48ch]">
          No account, no card. Fill this in and we&apos;ll confirm everything
          with you on WhatsApp.
        </p>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 mt-12">
          <div className="lg:col-span-7">
            <OrderForm
              productId={product.id}
              variantId={variant.id}
              quantity={quantity}
              size={variant.size}
              color={variant.color}
            />
          </div>

          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <OrderSummary
                productName={product.name}
                collectionName={product.collection?.name}
                imagePath={product.images[0]?.storage_path ?? null}
                size={variant.size}
                color={variant.color}
                quantity={quantity}
                unitPriceCents={unitPrice}
                currency={product.currency}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function SelectionExpired({ slug, soldOut }: { slug: string; soldOut?: boolean }) {
  return (
    <div className="shell section-y text-center">
      <p className="type-label text-[color:var(--color-ink-faint)]">
        {soldOut ? 'Sold out' : 'Selection expired'}
      </p>
      <h1 className="type-display-m mt-6">
        {soldOut ? 'That size just went' : 'Choose your size again'}
      </h1>
      <p className="mt-4 text-[color:var(--color-ink-muted)] max-w-md mx-auto">
        {soldOut
          ? 'Someone ordered the last one while you were filling this in. Other sizes may still be available.'
          : 'The size and colour you picked are no longer attached to this order. Pick them again on the product page.'}
      </p>
      <Link href={`/products/${slug}`} className="btn-solid type-label mt-10">
        Back to the product
      </Link>
    </div>
  )
}
