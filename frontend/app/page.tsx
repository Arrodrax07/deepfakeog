'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Preloader } from '@/components/Preloader'
import CardNav from '@/components/CardNav'
import GridScan from '@/components/GridScan'

// Import the new cinematic sections
import { Hero } from '@/components/cinematic/Hero'
import { RealityVsDeepfake } from '@/components/cinematic/RealityVsDeepfake'
import { VideoDetection } from '@/components/cinematic/VideoDetection'
import { AudioDetection } from '@/components/cinematic/AudioDetection'
import { ImageDetection } from '@/components/cinematic/ImageDetection'
import { HowItWorks } from '@/components/cinematic/HowItWorks'
import { LiveDemo } from '@/components/cinematic/LiveDemo'
import { Features } from '@/components/cinematic/Features'
import { AboutContact } from '@/components/cinematic/AboutContact'

// Define the nautical/tech navigation items for the new CardNav
const cardNavItems = [
  {
    label: "Detection",
    bgColor: "#0D0716",
    textColor: "#06b6d4",
    links: [
      { label: "Deepfake Scan", href: "/detect", ariaLabel: "Scan" },
      { label: "Live Analysis", href: "/detect", ariaLabel: "Analysis" }
    ]
  },
  {
    label: "Intel",
    bgColor: "#170D27",
    textColor: "#fff",
    links: [
      { label: "Dashboard", href: "/", ariaLabel: "Home" },
      { label: "Analytics", href: "/analytics", ariaLabel: "Analytics" }
    ]
  },
  {
    label: "Security",
    bgColor: "#271E37",
    textColor: "#fff",
    links: [
      { label: "About Project", href: "/about", ariaLabel: "About" },
      { label: "Forensics", href: "/about", ariaLabel: "Forensics" }
    ]
  }
];


export default function Home() {
  const [mounted, setMounted] = useState(false)
  const [isReady, setIsReady] = useState(false)

  // Scroll Progress Indicator across top of page
  const [scrollProgress, setScrollProgress] = useState(0)

  useEffect(() => {
    setMounted(true)
    
    // Smooth scroll logic for progress bar
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollTop
      const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight
      const scroll = `${totalScroll / windowHeight}`
      setScrollProgress(Number(scroll))
    }
    
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  if (!mounted) return null

  return (
    // We add a 'scroll-smooth' and custom background color to the main container
    <main className="relative min-h-screen bg-black text-white selection:bg-cyan-500/30 selection:text-cyan-200 overflow-x-hidden pt-[env(safe-area-inset-top)]" suppressHydrationWarning>
      
      {/* Global Scroll Progress Indicator */}
      <motion.div 
        className="fixed top-0 left-0 h-1 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 z-[100] origin-left shadow-[0_0_15px_rgba(34,211,238,0.8)]"
        style={{ scaleX: scrollProgress, width: '100%' }}
      />
      
      <Preloader onComplete={() => setIsReady(true)} />
      
      {/* Cinematic Nav Bar Replacement */}
      <CardNav 
        items={cardNavItems} 
        baseColor="rgba(0,0,0,0.4)" 
        buttonBgColor="#06b6d4" 
        className="z-[70]"
      />

      {/* 
        Scroll-based storytelling sequence.
        Elements animate, build, and transform.
      */}
      <div className="relative z-10 flex flex-col w-full h-full">
        {/* Section 1: Cinematic Hero with Spline / Parallax */}
        <Hero isReady={isReady} />

        {/* Section 2: Reality vs Deepfake split screen */}
        <RealityVsDeepfake />

        {/* Section 3: AI Video Analysis Layer */}
        <VideoDetection />

        {/* Section 4: Acoustic Neural Integrity (Audio) */}
        <AudioDetection />

        {/* Section 5: Pixel-level verification (Image slider) */}
        <ImageDetection />

        {/* Section 6: Neural Pipeline (How it works) */}
        <HowItWorks />

        {/* Section 7: Live Upload Mockup */}
        <LiveDemo />

        {/* Section 8: Feature Grid / Stats */}
        <Features />

        {/* Section 9: Mission & Contact */}
        <AboutContact />
      </div>

      {/* Global Cinematic Background Replacement (Grid Scan instead of Light Rays) */}
      <div className="fixed inset-0 z-0 opacity-60" suppressHydrationWarning>
        <GridScan
          sensitivity={0.55}
          lineThickness={1}
          linesColor="#392e4e"
          gridScale={0.1}
          scanColor="#FF9FFC"
          scanOpacity={0.4}
          enablePost
          bloomIntensity={0.6}
          chromaticAberration={0.002}
          noiseIntensity={0.01}
        />
      </div>

    </main>
  )
}

