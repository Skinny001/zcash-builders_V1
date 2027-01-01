import type { Metadata } from 'next'
import { Instrument_Serif, Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const serif = Instrument_Serif({
  weight: '400',
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-serif-face',
})
const sans = Inter({ subsets: ['latin'], variable: '--font-sans-face' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono-face' })

export const metadata: Metadata = {
  title: {
    default: 'Zcash Builders — Learn to build on Zcash',
    template: '%s | Zcash Builders',
  },
  description:
    'A practical, hands-on developer program for Zcash. Build and demo apps on testnet or regtest, contribute to open source, and grow as a Zcash developer.',
  keywords: ['Zcash', 'developer', 'blockchain', 'privacy', 'ZEC', 'Zebra', 'Zaino', 'Zingolib'],
  openGraph: {
    title: 'Zcash Builders',
    description: 'Learn privacy engineering by building real Zcash applications.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  )
}
