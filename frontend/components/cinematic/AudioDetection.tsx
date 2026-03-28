'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef, useEffect, useState } from 'react'

export function AudioDetection() {
  const containerRef = useRef<HTMLElement>(null)
  
  // Generating initial nice-looking wave heights
  const [waveHeights, setWaveHeights] = useState<number[]>([])
  
  useEffect(() => {
    // Generate 64 bars
    const heights = Array.from({ length: 64 }, (_, i) => {
      // Create a nice sine-wave envelope mixed with noise
      const sine = Math.sin(i * 0.2) * 50
      const noise = Math.random() * 30
      return Math.max(10, 50 + sine + noise)
    })
    setWaveHeights(heights)
  }, [])

  return (
    <section ref={containerRef} className="relative w-full min-h-[120vh] bg-transparent flex flex-col items-center justify-center py-32 px-4">
      
      <div className="sticky top-1/4 w-full flex flex-col items-center text-center z-10 space-y-12">
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           whileInView={{ opacity: 1, y: 0 }}
           viewport={{ once: true, margin: "-100px" }}
        >
          <h2 className="text-4xl md:text-7xl font-bold text-white tracking-tighter mb-4">
            Even voices can be faked.
          </h2>
          <p className="text-xl text-white/40 max-w-2xl mx-auto font-light">
            Our acoustic neural integrity engine isolates synthetic speech, voice cloning artifacts, and non-linear audio splicing in milliseconds.
          </p>
        </motion.div>

        {/* Waveform Visualization Container */}
        <div className="w-full max-w-4xl h-64 relative flex items-center justify-between gap-1 px-4">
           {/* Center horizon line */}
           <div className="absolute top-1/2 left-0 w-full h-px bg-white/10" />

           {waveHeights.map((height, i) => (
              <motion.div
                key={i}
                className="w-full bg-cyan-400 rounded-full"
                style={{
                  height: `${height}%`,
                  boxShadow: '0 0 10px rgba(34,211,238,0.5)'
                }}
                animate={{
                   // Glitch effect: Randomly spike heights, change color to red
                   height: [`${height}%`, `${Math.random() * 100}%`, `${height}%`],
                   backgroundColor: ["#22d3ee", "#ef4444", "#22d3ee"],
                   boxShadow: ["0 0 10px rgba(34,211,238,0.5)", "0 0 20px rgba(239,68,68,0.8)", "0 0 10px rgba(34,211,238,0.5)"]
                }}
                transition={{
                  duration: 2 + Math.random(),
                  repeat: Infinity,
                  repeatType: "reverse",
                  delay: i * 0.05,
                  ease: "easeInOut"
                }}
              />
           ))}

           {/* Scanning Interface Overlay */}
           <motion.div 
             className="absolute top-0 bottom-0 w-32 border-x border-cyan-400 bg-cyan-400/5 backdrop-blur-[2px] shadow-[0_0_30px_rgba(34,211,238,0.2)] z-20 pointer-events-none"
             animate={{ left: ["0%", "85%"] }}
             transition={{ duration: 4, repeat: Infinity, ease: "linear", repeatType: "reverse" }}
           >
             <div className="absolute top-2 left-2 text-[8px] font-mono text-cyan-400 tracking-widest hidden md:block">
               FREQ_ANALYSIS: ACTIVE
             </div>
             <div className="absolute bottom-2 left-2 flex gap-1 items-end h-4 w-12 hidden md:flex">
                <div className="w-1 h-3 bg-cyan-400" />
                <div className="w-1 h-4 bg-cyan-400" />
                <div className="w-1 h-2 bg-cyan-400" />
             </div>
           </motion.div>

           {/* Audio Detection Warning Overlay */}
           <motion.div 
             className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 glassmorphism-dark px-6 py-3 rounded-full border border-red-500/50 flex items-center gap-3 z-30"
             initial={{ opacity: 0, scale: 0.8 }}
             whileInView={{ opacity: 1, scale: 1 }}
             viewport={{ once: true, margin: "-100px" }}
             animate={{ boxShadow: ["0 0 20px rgba(239,68,68,0.2)", "0 0 40px rgba(239,68,68,0.6)", "0 0 20px rgba(239,68,68,0.2)"] }}
             transition={{ duration: 2, repeat: Infinity }}
           >
              <div className="w-2 h-2 rounded-full bg-red-500" />
              <span className="text-red-400 font-mono text-sm font-bold tracking-widest">VOICE_CLONE_DETECTED</span>
           </motion.div>

        </div>
      </div>
    </section>
  )
}
