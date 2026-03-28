'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Navbar } from '@/components/Navbar'
import { UltimateGrid } from '@/components/UltimateGrid'
import { Preloader } from '@/components/Preloader'
import { DeepfakeHero } from '@/components/DeepfakeHero'
import { Statistics } from '@/components/Statistics'
import { TechnologyScroll } from '@/components/TechnologyScroll'
import { DetectionServices } from '@/components/DetectionServices'
import { ServiceSection } from '@/components/ServiceSection'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export default function Home() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <main className="relative min-h-screen bg-black selection:bg-cyan-500/30 selection:text-cyan-200" suppressHydrationWarning>
      <Preloader />
      
      <UltimateGrid />
      <Navbar />

      <DeepfakeHero />

      <section className="relative z-10 bg-black">
        <Statistics />
      </section>

      <div id="services">
        <DetectionServices />
      </div>

      <div className="space-y-0">
        <ServiceSection 
          title="Predictive Video Forensics"
          subtitle="Horizon 01"
          description="Our multi-expert neural network architecture analyzes temporal consistency and facial geometry in real-time. We detect sophisticated deepfakes that traditional frame-by-frame analysis misses."
          imagePath="/images/video_service_bg.png"
          features={[
            "Temporal Artifact Detection",
            "Facial Mesh Verification",
            "Lip-Sync Inconsistency Check",
            "Frame-level Anomaly Mapping"
          ]}
        />

        <ServiceSection 
          title="Acoustic Neural Integrity"
          subtitle="Horizon 02"
          description="Verify the biological authenticity of any audio sample. Our system identifies synthetic speech patterns, voice cloning artifacts, and non-linear audio splicing with 99% precision."
          imagePath="/images/audio_service_bg.png"
          features={[
            "Voice Clone Identification",
            "Spectrogram Deep Analysis",
            "Synthesized Pattern Matching",
            "Audio Splicing Detection"
          ]}
          reverse
        />

        <ServiceSection 
          title="Visionary Image Guard"
          subtitle="Horizon 03"
          description="Uncover the digital signature of GANs and Diffusion models. We analyze pixel-level noise distributions and lighting inconsistencies to verify image authenticity across global standards."
          imagePath="/images/image_service_bg.png"
          features={[
            "GAN Artifact Detection",
            "Diffusion Pattern Mapping",
            "Metadata Integrity Check",
            "Lighting & Shadow Validation"
          ]}
        />
      </div>

      <TechnologyScroll />

      {}
      <section className="relative py-40 bg-black border-t border-white/5">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,163,255,0.05)_0%,transparent_70%)]" />
        
        <div className="max-w-7xl mx-auto px-4 text-center space-y-12 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <h2 className="text-4xl md:text-7xl font-bold text-white tracking-tighter">
              READY FOR THE<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-white">FORENSIC ERA?</span>
            </h2>
            <p className="text-white/40 text-lg max-w-2xl mx-auto font-medium">
              Join the elite organizations using DeepGuard to protect their institutional integrity from synthetic media threats.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <Link
              href="/detect"
              className="inline-flex items-center gap-4 rounded-full bg-white text-black px-12 py-5 font-bold text-lg hover:bg-cyan-400 transition-all duration-500 hover:shadow-[0_0_40px_rgba(0,163,255,0.5)] active:scale-95"
            >
              Initialize Detection
              <ArrowRight className="h-6 w-6" />
            </Link>
          </motion.div>
        </div>
      </section>

      {}
      <footer className="py-12 bg-black border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-white tracking-widest uppercase">
              Deep<span className="text-cyan-400">Guard</span>
            </span>
          </div>
          <p className="text-[10px] text-white/20 tracking-[0.4em] uppercase">
            © 2026 Systematic Forensics. All rights reserved.
          </p>
          <div className="flex gap-8">
            {['Strategy', 'Technology', 'Legal'].map((item) => (
              <Link key={item} href="#" className="text-[10px] text-white/40 hover:text-cyan-400 transition-colors uppercase tracking-widest">
                {item}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </main>
  )
}
