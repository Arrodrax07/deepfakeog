import React from "react"
import type { Metadata } from 'next'
import { Outfit } from 'next/font/google'

import './globals.css'
import { SmoothScrollProvider } from '@/components/cinematic/SmoothScrollProvider'
import { Cursor } from '@/components/cinematic/Cursor'
import { DetectionProvider } from '@/context/DetectionContext'

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
})

export const metadata: Metadata = {
  title: 'DeepGuard - Deepfake Detection',
  description: 'Advanced deepfake detection system for images, audio, and video',
  generator: 'v0.app',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={outfit.variable}>
      <body className="font-sans antialiased dark bg-slate-950 text-slate-50 selection:bg-cyan-500/30 selection:text-cyan-200" suppressHydrationWarning>
        <DetectionProvider>
          <SmoothScrollProvider>
            {children}
            <Cursor />
          </SmoothScrollProvider>
        </DetectionProvider>
      </body>
    </html>
  )
}
