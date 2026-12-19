import type { Metadata } from 'next'
import { Plus_Jakarta_Sans, Fraunces } from 'next/font/google'
import './globals.css'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
})

const fraunces = Fraunces({
  subsets: ['latin', 'latin-ext'],
  weight: ['500', '600', '700'],
  variable: '--font-fraunces',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://lezizdiyet.com'),
  title: {
    default: 'Leziz Diyet | Adrese Teslim Diyet Yemek ve Detoks Paketleri',
    template: '%s | Leziz Diyet',
  },
  description:
    'Uzman diyetisyenlerimiz tarafından hazırlanan günlük taze, katkısız ve lezzetli adrese teslim diyet yemekleri, glutensiz menüler ve detoks paketleri.',
  openGraph: {
    type: 'website',
    locale: 'tr_TR',
    siteName: 'Leziz Diyet',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="tr" className={`${jakarta.variable} ${fraunces.variable}`}>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-white text-ld-ink antialiased selection:bg-ld-petrol selection:text-white"
      >
        {children}
      </body>
    </html>
  )
}