'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'

export function RealityVsDeepfake() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  })

  // Reveal the deepfake side as user scrolls
  const clipPathBase = useTransform(scrollYProgress, [0.3, 0.6], [100, 50])
  const clipPathStr = useTransform(clipPathBase, (val) => `polygon(0 0, ${val}% 0, ${val}% 100%, 0 100%)`)

  return (
    <section ref={containerRef} className="relative w-full h-[150vh] bg-transparent">
      <div className="sticky top-0 h-screen w-full flex items-center justify-center overflow-hidden">
        
        {/* Background Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_50%,#000_20%,transparent_100%)]" />

        {/* Text Reveal */}
        <div className="absolute top-20 left-0 w-full text-center z-30 pointer-events-none">
          <motion.h2 
            className="text-3xl md:text-5xl font-bold text-white tracking-widest uppercase"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 1 }}
          >
            Can you tell the difference?
          </motion.h2>
          <motion.p
            className="text-cyan-400 mt-4 text-xl tracking-widest font-mono"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 1, delay: 0.5 }}
          >
            OUR AI CAN.
          </motion.p>
        </div>

        {/* Split Screen Container */}
        <div className="relative w-full max-w-6xl aspect-[16/9] mx-4 rounded-xl overflow-hidden border border-white/10 shadow-2xl">
          
          {/* Base Layer: REAL */}
          <div className="absolute inset-0 bg-slate-900 flex items-center justify-center">
             <div className="relative w-full h-full">
                <img 
                  src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=2000" 
                  alt="Real Person"
                  className="w-full h-full object-cover object-center grayscale-[0.2]"
                />
                <div className="absolute bottom-4 right-4 bg-black/50 backdrop-blur-md px-4 py-2 rounded border border-white/10">
                  <span className="text-white/60 font-mono text-sm tracking-widest">REAL</span>
                </div>
             </div>
          </div>

          {/* Top Layer: DEEPFAKE (Clipped) */}
          <motion.div 
            className="absolute inset-0 bg-slate-900 border-r-2 border-cyan-400"
            style={{ clipPath: clipPathStr }}
          >
            <div className="relative w-full h-full">
              <img 
                src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=2000" 
                alt="Deepfake Version"
                className="w-full h-full object-cover object-center saturate-150 hue-rotate-[15deg] contrast-125"
              />
              {/* Fake Glitch Overlays */}
              <div className="absolute inset-0 opacity-20 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjZmZmIiAvPgo8cmVjdCB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMDAwIiAvPgo8L3N2Zz4=')] mix-blend-overlay" />
              
              <motion.div 
                className="absolute inset-0 bg-red-500/10 mix-blend-color-dodge pointer-events-none"
                animate={{ opacity: [0, 0.5, 0] }}
                transition={{ duration: 0.1, repeat: Infinity, repeatType: "mirror", repeatDelay: 2.5 }}
              />

              {/* Scanning Line overlay */}
              <motion.div 
                className="absolute top-0 left-0 w-full h-1 bg-cyan-400 shadow-[0_0_15px_rgba(34,211,238,1)] z-10"
                animate={{ y: ["0%", "10000%"] }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              />

              <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-md px-4 py-2 rounded border border-red-500/30">
                <span className="text-red-400 font-mono text-sm tracking-widest">SYNTHETIC (99.8% FAKE)</span>
              </div>
            </div>
          </motion.div>

          {/* Center Divider Line Tooltip */}
          <motion.div 
            className="absolute inset-y-0 w-8 -ml-4 flex items-center justify-center z-20 pointer-events-none"
            style={{ left: useTransform(clipPathBase, val => `${val}%`) }}
          >
            <div className="h-full w-px bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)] relative">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black border border-cyan-400 flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.5)]">
                 <div className="w-1 h-1 bg-cyan-400 rounded-full" />
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  )
}
