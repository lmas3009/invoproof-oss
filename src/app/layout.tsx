import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: {
    default: 'InvoProof',
    template: '%s | InvoProof',
  },
  description: 'A simple local invoice generator.',
  icons: { icon: '/icon.svg' },
  // Local tool: never index it, even if someone exposes it by accident.
  robots: { index: false, follow: false },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <head>
        <meta name="theme-color" content="#0F6E56" />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  )
}
