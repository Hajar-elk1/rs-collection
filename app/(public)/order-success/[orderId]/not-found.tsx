import Link from 'next/link'

export default function OrderNotFound() {
  return (
    <div className="shell section-y text-center">
      <p className="type-label text-[color:var(--color-ink-faint)]">Link expired</p>
      <h1 className="type-display-m mt-6">We can&apos;t find that order</h1>
      <p className="mt-4 text-[color:var(--color-ink-muted)] max-w-md mx-auto">
        Order links expire after 30 days. If you placed an order recently,
        message us on WhatsApp with your order number and we&apos;ll pull it up.
      </p>
      <Link href="/contact" className="btn-solid type-label mt-10">Contact us</Link>
    </div>
  )
}
