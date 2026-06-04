// ============================================================
// POKITO AI — Root Layout
// ============================================================

import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'Pokito AI — Two Minds. One Answer.',
    template: '%s | Pokito AI',
  },
  description:
    'Ask once. Get two perspectives from the world\'s most powerful AI models simultaneously — Gemini 2.5 Flash Lite and Llama 3.3 70B.',
  keywords: ['AI', 'Gemini', 'Llama', 'Multi-model AI', 'Chat', 'Pokito AI'],
  authors: [{ name: 'Pokito AI Team' }],
  creator: 'Pokito AI',
  openGraph: {
    type: 'website',
    title: 'Pokito AI — Two Minds. One Answer.',
    description: 'Experience two world-class AI models responding to your prompts simultaneously.',
    siteName: 'Pokito AI',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Pokito AI',
    description: 'Two AI models. One question. Infinite perspectives.',
  },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#09090f',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body
        className="antialiased"
        style={{ background: 'var(--bg)', color: 'var(--text-1)', minHeight: '100vh', overflowX: 'hidden' }}
      >
        {children}
      </body>
    </html>
  )
}
