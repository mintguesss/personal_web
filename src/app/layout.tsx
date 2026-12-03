// src/app/layout.tsx
import type { Metadata } from 'next'
import '../styles/globals.css'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import ScrollToTop from '@/components/ScrollToTop'
import { siteData } from '@/data/portfolio'

export const viewport = {
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  title: { default: `${siteData.nameEn} | Portfolio`, template: `%s | ${siteData.nameEn}` },
  description: `${siteData.institution} ${siteData.title}，專注於邊緣 AI、電腦視覺、AI Agent 與全端開發。`,
  metadataBase: new URL('https://mintguesss.github.io'),
  // Preview card for LinkedIn, Threads, Facebook, Slack and the like.
  openGraph: {
    type: 'website',
    locale: 'zh_TW',
    url: '/personal_web/',
    siteName: `${siteData.name} ${siteData.nameEn}`,
    title: `${siteData.name} ${siteData.nameEn} | Portfolio`,
    description: `${siteData.institution} ${siteData.title}，專注於邊緣 AI、電腦視覺、AI Agent 與全端開發。`,
    images: [{ url: '/personal_web/og.png?v=3', width: 1200, height: 630, alt: `${siteData.name} ${siteData.nameEn}` }],
  },
  twitter: { card: 'summary_large_image', images: ['/personal_web/og.png?v=3'] },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-TW">
      <body>
        <Navbar />
        <main style={{ minHeight: '100vh' }}>{children}</main>
        <Footer />
        <ScrollToTop />
      </body>
    </html>
  )
}
