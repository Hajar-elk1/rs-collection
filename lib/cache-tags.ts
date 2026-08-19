/**
 * Cache tags let an admin mutation update the statically-generated
 * storefront within seconds, without a redeploy.
 */
export const tags = {
  products: 'products',
  product: (slug: string) => `product:${slug}`,
  collections: 'collections',
  collection: (slug: string) => `collection:${slug}`,
  settings: 'settings',
} as const
