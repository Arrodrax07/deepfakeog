'use client'

import { motion, useMotionValue, useTransform } from 'framer-motion'
import { useState, useRef, useEffect } from 'react'
import { Image as ImageIcon, Search } from 'lucide-react'

export function ImageDetection() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [containerWidth, setContainerWidth] = useState(0)

  // Drag x value for the slider
  const x = useMotionValue(0)
  
  useEffect(() => {
    if (containerRef.current) {
      setContainerWidth(containerRef.current.offsetWidth)
      x.set(containerRef.current.offsetWidth / 2)
    }
    
    const handleResize = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth)
        // Reset to middle on resize
        x.set(containerRef.current.offsetWidth / 2)
      }
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [x])

  // Map drag x to percentage for clip-path
  const clipPercentage = useTransform(x, [0, containerWidth], [0, 100])
  const clipPathBase = useTransform(clipPercentage, (val) => `inset(0 ${100 - val}% 0 0)`)

  return (
    <section className="relative w-full min-h-[100vh] bg-transparent flex flex-col items-center justify-center py-20 px-4">
      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-blue-500/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="text-center space-y-4 mb-16 relative z-10 w-full max-w-4xl mx-auto">
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           whileInView={{ opacity: 1, y: 0 }}
           viewport={{ once: true }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 text-xs font-mono tracking-widest text-blue-400 uppercase mb-4">
            <ImageIcon className="w-4 h-4" />
            Pixel-Level Verification
          </div>
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight text-white mb-6">
            Beyond the Naked Eye
          </h2>
          <p className="text-lg text-white/40 max-w-2xl mx-auto">
            Drag the slider to reveal hidden artifacts. Our engine zooms into pixel noise distributions to detect diffusion and GAN signatures invisible to humans.
          </p>
        </motion.div>
      </div>

      {/* Before / After Slider Container */}
      <div 
        ref={containerRef}
        className="relative w-full max-w-5xl aspect-[16/9] md:aspect-[21/9] rounded-2xl overflow-hidden border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.8)] touch-none select-none z-20"
      >
        {/* Base Image (Deepfake / Manipulated) */}
        <div className="absolute inset-0 bg-slate-900 pointer-events-none">
          <img 
            src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2000&auto=format&fit=crop" 
            alt="AI Image"
            className="w-full h-full object-cover grayscale-[0.5] contrast-150 brightness-75"
            draggable={false}
          />
          {/* Artifact Highlights */}
          <motion.div 
            className="absolute top-1/4 right-1/4 w-32 h-32 border border-red-500 bg-red-500/20 backdrop-blur-sm rounded-full flex flex-col items-center justify-center"
            animate={{ scale: [1, 1.05, 1], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Search className="text-red-500 w-6 h-6 mb-1" />
            <span className="text-[10px] text-red-500 font-mono font-bold text-center leading-tight">
              NOISE<br/>PATTERN<br/>MATCH
            </span>
          </motion.div>
        </div>

        {/* Top Image (Original / Clean) clipped by slider */}
        <motion.div 
          className="absolute inset-0 bg-slate-900 pointer-events-none"
          style={{ clipPath: clipPathBase }}
        >
          <img 
            src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2000&auto=format&fit=crop" 
            alt="Original Image"
            className="w-full h-full object-cover"
            draggable={false}
          />
          <div className="absolute top-4 left-4 glassmorphism px-3 py-1 rounded text-white/80 text-xs font-mono tracking-widest">
            SOURCE: VERIFIED
          </div>
        </motion.div>

        {/* The Slider Handle */}
        <motion.div
           className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize hover:bg-cyan-400 transition-colors z-30 flex items-center justify-center shadow-[0_0_15px_rgba(255,255,255,0.8)]"
           style={{ x }}
           drag="x"
           dragConstraints={containerRef}
           dragElastic={0}
           dragMomentum={false}
        >
          {/* Handle Grip */}
          <div className="absolute w-8 h-12 bg-white rounded flex items-center justify-center shadow-lg border border-black/10 transition-transform active:scale-95">
             <div className="flex gap-1">
               <div className="w-0.5 h-6 bg-black/20 rounded-full" />
               <div className="w-0.5 h-6 bg-black/20 rounded-full" />
             </div>
          </div>
        </motion.div>
        
        {/* Fake Side Label */}
        <motion.div className="absolute top-4 right-4 glassmorphism px-3 py-1 rounded text-red-400 border border-red-500/30 text-xs font-mono tracking-widest pointer-events-none z-10">
          DETECTED: AI GENERATED
        </motion.div>
        
      </div>

    </section>
  )
}
