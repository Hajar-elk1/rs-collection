import { ProductCard } from './product-card'
import { Stagger, StaggerItem } from '@/components/motion/stagger'
import { EmptyState } from '@/components/ui/states'
import type { ProductWithMedia } from '@/types'

export function ProductGrid({
  products, emptyTitle = 'No pieces available yet.', emptyDescription,
}: {
  products: ProductWithMedia[]
  emptyTitle?: string
  emptyDescription?: string
}) {
  if (!products.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />
  }

  return (
    <Stagger className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-12 md:gap-x-6 md:gap-y-16">
      {products.map((product, index) => (
        <StaggerItem key={product.id}>
          <ProductCard product={product} priority={index < 4} />
        </StaggerItem>
      ))}
    </Stagger>
  )
}
