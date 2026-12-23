import type { Metadata, Viewport } from 'next'
import { Instrument_Serif, Geist, Archivo } from 'next/font/google'
import { site } from '@/lib/site'
import './globals.css'

/**
 * Two families. Instrument Serif for display, Geist for everything else.
 * Both self-hosted by next/font, so there is no render-blocking request to
 * Google and no layout shift when they load.
 */
const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
  display: 'swap',
})

/** Heavy, condensed grotesque for the big editorial statements. */
const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-archivo',
  display: 'swap',
})

const geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.name,
    template: `%s — ${site.name}`,
  },
  description: 'Ready-to-wear, released in limited drops.',
  openGraph: {
    type: 'website',
    siteName: site.name,
    locale: 'fr_MA',
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  themeColor: '#F4EDE0',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,      // never block pinch-zoom
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${instrumentSerif.variable} ${geist.variable} ${archivo.variable}`}>
      <body>{children}</body>
    </html>
  )
}
