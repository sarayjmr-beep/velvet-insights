// app/layout.tsx — Velvet Insights root layout
// Destination: app/layout.tsx

import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'Velvet Insights', template: '%s | Velvet Insights' },
  description: 'Analiza y optimiza tu contenido en redes sociales con inteligencia artificial.',
  keywords: ['social media analytics', 'AI content analysis', 'Instagram analytics', 'TikTok analytics'],
  authors: [{ name: 'Velvet Insights' }],
  openGraph: {
    type: 'website',
    locale: 'es_ES',
    url: 'https://velvetinsights.com',
    siteName: 'Velvet Insights',
    title: 'Velvet Insights — Analítica Social con IA',
    description: 'Analiza y optimiza tu contenido en redes sociales con inteligencia artificial.',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className="bg-background text-text-primary antialiased">
        {children}
      </body>
    </html>
  )
}
