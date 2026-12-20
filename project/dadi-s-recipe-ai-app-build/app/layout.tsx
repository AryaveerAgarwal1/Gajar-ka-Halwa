import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Fraunces, Instrument_Sans, Noto_Sans_Devanagari } from 'next/font/google'
import { CookingSessionProvider } from '@/lib/session/cooking-session'
import './globals.css'

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  axes: ['opsz', 'SOFT'],
})

const instrument = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-instrument',
})

const devanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  variable: '--font-devanagari',
  preload: false,
})

export const metadata: Metadata = {
  title: "Dadi's Recipe AI — Cook along with your family's recipes",
  description:
    "Turn Dadi's cooking videos into recipes you can understand, follow and cook with confidence — step by step, in her own words.",
  generator: 'v0.app',
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#FAF7F0',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${instrument.variable} ${devanagari.variable} bg-background`}>
      <body className="font-sans antialiased">
        <CookingSessionProvider>{children}</CookingSessionProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
