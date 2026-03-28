'use client'

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { Play, Activity, ScanFace, Maximize } from 'lucide-react'

export function VideoDetection() {
  const containerRef = useRef<HTMLDivElement>(null)

  // 3D Tilt values
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 15, mass: 0.1 })
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 15, mass: 0.1 })

  // Transform raw mouse values into rotation angles (-5 to 5 degrees)
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["5deg", "-5deg"])
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-5deg", "5deg"])

  // Transform light glare position
  const glareX = useTransform(mouseXSpring, [-0.5, 0.5], ["100%", "0%"])
  const glareY = useTransform(mouseYSpring, [-0.5, 0.5], ["100%", "0%"])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    
    // Calculate mouse position relative to center of element (as a -0.5 to 0.5 value)
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top
    const xPct = mouseX / rect.width - 0.5
    const yPct = mouseY / rect.height - 0.5
    
    x.set(xPct)
    y.set(yPct)
  }

  const handleMouseLeave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <section className="relative w-full min-h-screen bg-transparent flex flex-col items-center justify-center py-32 px-4 overflow-hidden z-20 pointer-events-none">
      
      {/* Background radial gradient */}
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-full bg-[radial-gradient(circle_at_center,rgba(0,163,255,0.03)_0%,transparent_60%)] pointer-events-none" />

      {/* Section Header */}
      <div className="text-center space-y-4 mb-20 relative z-10 w-full max-w-4xl mx-auto pointer-events-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 text-xs font-mono tracking-widest text-cyan-400 uppercase mb-4"
        >
          <Activity className="w-4 h-4" />
          Neural Flow Analysis
        </motion.div>
        
        <motion.h2 
          className="text-4xl md:text-6xl font-bold tracking-tight text-white mb-6"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          Frame-by-Frame Precision
        </motion.h2>
        <motion.p
          className="text-lg text-white/40 max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          Temporal inconsistencies and spatial artifacts are identified in milliseconds. Our video pipeline dissects every frame.
        </motion.p>
      </div>

      {/* Video Player UI Mockup with 3D Tilt */}
      <div 
        className="relative w-full max-w-5xl aspect-video rounded-2xl perspective-1000 pointer-events-auto"
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <motion.div 
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
          className="w-full h-full rounded-2xl bg-[#0a0a0a] border border-white/10 shadow-[0_30px_50px_rgba(0,0,0,0.8)] overflow-hidden relative"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          {/* Dynamic Glare Layer */}
          <motion.div 
            className="absolute inset-0 z-[50] mix-blend-overlay pointer-events-none opacity-40 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.8)__0%,transparent_50%)]"
            style={{ left: glareX, top: glareY, transform: 'translate(-50%, -50%)', width: '200%', height: '200%' }}
          />

          {/* Mock Video Content */}
          <div className="absolute inset-0 bg-slate-900 flex items-center justify-center transform-gpu" style={{ transform: "translateZ(-50px)" }}>
              <img 
                src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=2000" 
                alt="Video Scene"
                className="w-full h-full object-cover opacity-50 grayscale"
              />
          </div>

          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 transform-gpu" style={{ transform: "translateZ(20px)" }}>
            <div className="w-20 h-20 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center">
               <Play className="w-8 h-8 text-white ml-2" />
            </div>
          </div>

          {/* AI Heatmap and Bounding Box */}
          <motion.div 
            className="absolute right-1/4 top-1/4 w-48 h-64 border-2 border-red-500 rounded-lg shadow-[0_0_20px_rgba(239,68,68,0.5)] z-20 pointer-events-none transform-gpu"
            style={{ transform: "translateZ(40px)" }}
            initial={{ scale: 1.5, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.8, duration: 0.5, type: 'spring' }}
          >
            {/* Edge track points */}
            <div className="absolute -top-1 -left-1 w-2 h-2 bg-red-500" />
            <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-500" />
            <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-red-500" />
            <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-red-500" />
            
            <div className="absolute -top-8 left-0 bg-red-500 text-black text-[10px] font-mono px-2 py-1 font-bold rounded flex items-center gap-2 shadow-[0_0_15px_rgba(239,68,68,0.5)]">
              <ScanFace className="w-3 h-3" />
              SYNTHETIC_FACE: 99.8%
            </div>

            <div className="absolute inset-0 bg-gradient-to-br from-red-500/20 via-orange-500/10 to-transparent mix-blend-color-dodge rounded" />
          </motion.div>

          {/* UI Overlay Controls & Stats - Glassmorphism cards */}
          <div className="absolute top-6 left-6 flex flex-col gap-4 z-30 transform-gpu" style={{ transform: "translateZ(30px)" }}>
            <motion.div 
              className="backdrop-blur-xl bg-black/40 border border-white/10 rounded-xl p-4 w-48 shadow-xl"
               initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 1 }}
            >
              <div className="text-white/40 text-[10px] uppercase tracking-widest mb-1">Confidence Score</div>
              <div className="text-3xl font-light text-white tracking-tight flex items-baseline">
                99.8<span className="text-sm text-cyan-400 ml-1">%</span>
              </div>
            </motion.div>
            
            <motion.div 
              className="backdrop-blur-xl bg-black/40 border border-white/10 rounded-xl p-4 w-48 space-y-2 shadow-xl"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 1.2 }}
            >
              <div className="flex justify-between items-end">
                <span className="text-white/40 text-[10px] uppercase">Temporal Consistency</span>
                <span className="text-red-400 font-mono text-xs text-right">FAIL</span>
              </div>
              <div className="w-full h-1 bg-white/10 rounded-[1px] overflow-hidden">
                <div className="w-[12%] h-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,1)]" />
              </div>

              <div className="flex justify-between items-end pt-2">
                <span className="text-white/40 text-[10px] uppercase">Lighting Match</span>
                <span className="text-cyan-400 font-mono text-xs text-right">PASS</span>
              </div>
              <div className="w-full h-1 bg-white/10 rounded-[1px] overflow-hidden">
                <div className="w-[88%] h-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,1)]" />
              </div>
            </motion.div>
          </div>

          <div className="absolute bottom-6 inset-x-6 h-12 backdrop-blur-md bg-black/60 border border-white/10 rounded-lg flex items-center px-4 z-30 gap-4 transform-gpu shadow-2xl" style={{ transform: "translateZ(50px)" }}>
            <Play className="w-4 h-4 text-white/50" />
            <div className="flex-1 h-1 bg-white/10 rounded-full relative overflow-hidden">
              <motion.div 
                className="absolute top-0 left-0 h-full bg-cyan-400 w-1/3 shadow-[0_0_10px_rgba(34,211,238,0.8)]"
                initial={{ width: "0%" }}
                whileInView={{ width: "40%" }}
                transition={{ duration: 5, ease: "linear" }}
                viewport={{ once: true }}
              />
              <div className="absolute top-0 right-1/4 h-full w-1/4 bg-red-500/50" />
            </div>
            <div className="text-xs font-mono text-white/50">0:14 / 1:02</div>
            <Maximize className="w-4 h-4 text-white/50" />
          </div>

        </motion.div>
      </div>

    </section>
  )
}
