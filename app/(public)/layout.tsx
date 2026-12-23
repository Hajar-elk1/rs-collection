import { Navbar } from '@/components/public/layout/navbar'
import { Footer } from '@/components/public/layout/footer'
import { AnnouncementBar } from '@/components/public/layout/announcement-bar'
import { MotionProvider } from '@/components/motion/motion-provider'
import { SmoothScroll } from '@/components/public/experience/smooth-scroll'
import { Cursor } from '@/components/public/experience/cursor'
import { getPublicSettings, getWhatsAppNumber } from '@/lib/data/settings'

/**
 * The storefront layout. Note what is absent: any session read, any auth
 * provider, any account menu. That absence is what lets every page below
 * this layout be statically generated and served from the edge.
 */
export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [settings, whatsappNumber] = await Promise.all([
    getPublicSettings(),
    getWhatsAppNumber(),
  ])

  return (
    <MotionProvider>
      <SmoothScroll />
      <Cursor />
      <div className="grain" aria-hidden />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:top-3 focus:left-3 focus:bg-[color:var(--color-ink)] focus:text-[color:var(--color-paper)] focus:px-4 focus:py-2 type-label"
      >
        Skip to content
      </a>

      {settings.announcementActive && settings.announcementText && (
        <AnnouncementBar text={settings.announcementText} />
      )}

      <Navbar brandName={settings.brandName} instagramUrl={settings.instagramUrl} />

      <main id="main">{children}</main>

      <Footer
        brandName={settings.brandName}
        instagramUrl={settings.instagramUrl}
        whatsappNumber={whatsappNumber}
      />
    </MotionProvider>
  )
}
