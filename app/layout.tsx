import type { Metadata, Viewport } from 'next'
import { Michroma, Hanken_Grotesk } from 'next/font/google'
import './globals.css'

const michroma = Michroma({ weight: '400', subsets: ['latin'], variable: '--font-michroma', display: 'swap' })
const hanken = Hanken_Grotesk({ weight: ['400', '500'], subsets: ['latin'], variable: '--font-hanken', display: 'swap' })

export const metadata: Metadata = {
  title: 'KLYO LAB | Stand fieristici, eventi e brand experience a Padova',
  description: 'Progettiamo, realizziamo e allestiamo stand ed esperienze che le persone ricordano. In Italia e all’estero.',
  robots: { index: false, follow: false }, // anteprima: noindex
}
export const viewport: Viewport = { themeColor: '#0D0D0D' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={`${michroma.variable} ${hanken.variable}`}>
      <body className="bg-ink text-white">{children}</body>
    </html>
  )
}
