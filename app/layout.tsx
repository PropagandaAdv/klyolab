import type { Metadata, Viewport } from 'next'
import { Michroma, Hanken_Grotesk } from 'next/font/google'
import './globals.css'

const michroma = Michroma({ weight: '400', subsets: ['latin'], variable: '--font-michroma', display: 'swap' })
const hanken = Hanken_Grotesk({ weight: ['400', '500'], subsets: ['latin'], variable: '--font-hanken', display: 'swap' })

export const metadata: Metadata = {
  title: 'KLYO LAB | Stand fieristici, eventi e brand experience a Padova',
  description: 'Progettiamo, realizziamo e allestiamo stand ed esperienze che le persone ricordano. In Italia e all’estero.',
  robots: { index: false, follow: false }, // anteprima: noindex
  openGraph: {
    title: 'KLYO LAB | Diamo spazio al tuo brand',
    description: 'Stand fieristici, eventi e brand experience a Padova.',
    type: 'website',
    locale: 'it_IT',
    images: [{ url: '/og.jpg', width: 1200, height: 627, alt: 'Stand fieristico realizzato da KLYO LAB' }],
  },
}
export const viewport: Viewport = { themeColor: '#0D0D0D' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={`${michroma.variable} ${hanken.variable}`}>
      <body className="bg-ink text-white">{children}</body>
    </html>
  )
}
