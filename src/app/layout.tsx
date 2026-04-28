import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'Dum Noorani — Table Management',
  description: 'Restaurant table management system for Dum Noorani',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased bg-stone-950 text-stone-100`}>
        {children}
      </body>
    </html>
  )
}
