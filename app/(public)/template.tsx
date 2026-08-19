import { PageTransition } from '@/components/public/layout/page-transition'

/**
 * template.tsx remounts on every navigation (layout.tsx does not), which is
 * what makes a page transition possible without re-rendering the navbar.
 */
export default function PublicTemplate({ children }: { children: React.ReactNode }) {
  return <PageTransition>{children}</PageTransition>
}
