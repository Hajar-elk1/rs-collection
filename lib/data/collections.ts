import 'server-only'
import { unstable_cache } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createPublicClient } from '@/lib/supabase/public'
import { tags } from '@/lib/cache-tags'
import type { CollectionRow } from '@/types'

export async function getLiveCollections(): Promise<CollectionRow[]> {
  const supabase = createPublicClient()
  const { data } = await supabase
    .from('collections')
    .select('*')
    .in('status', ['live', 'coming_soon'])
    .order('sort_order', { ascending: true })
    .order('release_date', { ascending: false })
  return data ?? []
}

export async function getCollectionBySlug(slug: string): Promise<CollectionRow | null> {
  const supabase = createPublicClient()
  const { data } = await supabase
    .from('collections')
    .select('*')
    .eq('slug', slug)
    .in('status', ['live', 'coming_soon'])
    .maybeSingle<CollectionRow>()
  return data ?? null
}

/** Slugs for generateStaticParams. Cached so a rebuild isn't a query storm. */
export const getPublishedCollectionSlugs = unstable_cache(
  async (): Promise<string[]> => {
    // Cookieless client: unstable_cache cannot contain a cookies() call.
    const supabase = createPublicClient()
    const { data } = await supabase
      .from('collections')
      .select('slug')
      .in('status', ['live', 'coming_soon'])
    return (data ?? []).map((r) => r.slug)
  },
  ['collection-slugs'],
  { tags: [tags.collections], revalidate: 3600 },
)

/** Admin view — sees drafts and archives too, under RLS. */
export async function getAllCollections(): Promise<CollectionRow[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('collections')
    .select('*')
    .order('sort_order', { ascending: true })
  return data ?? []
}

export async function getCollectionById(id: string): Promise<CollectionRow | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('collections')
    .select('*')
    .eq('id', id)
    .maybeSingle<CollectionRow>()
  return data ?? null
}
