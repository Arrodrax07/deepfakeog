'use client'

import { motion, useScroll, useTransform, useMotionValue, useSpring, AnimatePresence } from 'framer-motion'
import { useRef, useEffect, useState } from 'react'
import Spline from '@splinetool/react-spline'
import { TextReveal } from './TextReveal'

export function Hero({ isReady = false }: { isReady?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  })

  // Parallax effects
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"])
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0])
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.1])
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "100%"])

  // Magnetic Button Logic
  const buttonRef = useRef<HTMLButtonElement>(null)
  const magX = useMotionValue(0)
  const magY = useMotionValue(0)
  const springConfig = { damping: 15, stiffness: 150, mass: 0.1 }
  const springX = useSpring(magX, springConfig)
  const springY = useSpring(magY, springConfig)

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!buttonRef.current) return
    const rect = buttonRef.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    const distanceX = e.clientX - centerX
    const distanceY = e.clientY - centerY
    magX.set(distanceX * 0.2)
    magY.set(distanceY * 0.2)
  }

  const handleMouseLeave = () => {
    magX.set(0)
    magY.set(0)
  }

  return (
    <section 
      ref={containerRef}
      className="relative h-screen w-full flex items-center justify-center overflow-hidden bg-transparent"
    >
      {/* Dynamic Background Glow */}
      <AnimatePresence>
        {isReady && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 2 }}
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-full bg-[radial-gradient(circle_at_center,rgba(0,163,255,0.08)_0%,transparent_70%)] pointer-events-none"
          />
        )}
      </AnimatePresence>
      
      {/* 3D Spline centerpiece */}
      <motion.div 
        style={{ y, scale, opacity }}
        className="absolute inset-0 z-[1] flex items-center justify-center"
      >
        <div className="w-full h-full pointer-events-none md:pointer-events-auto mix-blend-screen mix-blend-luminosity">
          <Spline 
            scene="https://prod.spline.design/6Wq1Q7YGyM-iab9i/scene.splinecode" 
          />
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="relative z-[10] flex flex-col items-center justify-center text-center px-4 max-w-5xl mx-auto w-full h-full pt-20">
        <motion.div
          style={{ y: textY, opacity }}
          className="space-y-8 flex flex-col items-center"
        >
          <div className="text-5xl md:text-[5.5rem] font-black tracking-tighter text-white uppercase font-sans leading-[1.1] pb-2">
             <TextReveal text="Detect Reality." delay={0.2} staggerDelay={0.05} isReady={isReady} />
             <div className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 via-cyan-400 to-orange-500">
               <TextReveal text="Defeat Deepfakes." delay={0.8} staggerDelay={0.06} isReady={isReady} />
             </div>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={isReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 1, delay: 1.5, ease: [0.16, 1, 0.3, 1] }}
            className="text-lg md:text-2xl text-white/60 max-w-2xl font-light"
          >
            AI-powered detection for video, audio, and image manipulation. Real-time verification for the forensic era.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={isReady ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
            transition={{ duration: 1, delay: 1.8, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col sm:flex-row gap-6 pt-8"
          >
            <motion.button 
              ref={buttonRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              style={{ x: springX, y: springY }}
              className="relative px-8 py-4 bg-white/10 backdrop-blur-md border border-white/20 text-white font-semibold rounded-full overflow-hidden group hover:shadow-[0_0_30px_rgba(34,211,238,0.5)] transition-shadow duration-300"
            >
              <span className="relative z-10 flex items-center gap-2">
                Scan Now
                <motion.span 
                  className="w-2 h-2 rounded-full bg-cyan-400"
                  animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/30 to-blue-500/30 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-500" />
            </motion.button>
            <button className="relative px-8 py-4 bg-transparent border border-white/10 text-white/80 font-semibold rounded-full overflow-hidden hover:bg-white/5 transition-all duration-300 group">
              <span className="relative z-10 flex items-center gap-2">
                Watch Demo
              </span>
            </button>
          </motion.div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isReady ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 1, delay: 2.2 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-[10px] uppercase tracking-[0.2em] text-white/40">Scroll to Explore</span>
          <div className="w-[1px] h-12 bg-white/10 overflow-hidden relative">
            <motion.div 
              className="absolute top-0 left-0 w-full h-1/2 bg-cyan-400"
              animate={{ y: ["-100%", "200%"] }}
              transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            />
          </div>
        </motion.div>
      </div>
      
      {/* Bottom Gradient for smooth transition */}
      <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-black to-transparent z-[15] pointer-events-none" />
    </section>
  )
}
