'use client'

import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useEffect, useState } from 'react'

export function Cursor() {
  const [isVisible, setIsVisible] = useState(false)
  
  // Motion values for actual mouse position
  const mouseX = useMotionValue(-100)
  const mouseY = useMotionValue(-100)

  // Spring settings for the physical inertia
  const springConfig = { damping: 25, stiffness: 200, mass: 0.5 }
  const smoothX = useSpring(mouseX, springConfig)
  const smoothY = useSpring(mouseY, springConfig)

  // Secondary delayed spring for trailing "glow"
  const glowSpringConfig = { damping: 40, stiffness: 100, mass: 1 }
  const glowX = useSpring(mouseX, glowSpringConfig)
  const glowY = useSpring(mouseY, glowSpringConfig)

  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX)
      mouseY.set(e.clientY)
      if (!isVisible) setIsVisible(true)
    }
    
    const handleMouseLeave = () => setIsVisible(false)
    const handleMouseEnter = () => setIsVisible(true)

    window.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseleave', handleMouseLeave)
    document.addEventListener('mouseenter', handleMouseEnter)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseleave', handleMouseLeave)
      document.removeEventListener('mouseenter', handleMouseEnter)
    }
  }, [mouseX, mouseY, isVisible])

  if (!mounted) return null

  // We rely heavily on mix-blend-mode and pseudo-elements for the magnetic look
  return (
    <>
      {/* Primary Dot */}
      <motion.div
        className="fixed top-0 left-0 w-3 h-3 bg-white rounded-full mix-blend-difference pointer-events-none z-[9999]"
        style={{
          x: smoothX,
          y: smoothY,
          translateX: '-50%',
          translateY: '-50%',
          opacity: isVisible ? 1 : 0
        }}
        transition={{ opacity: { duration: 0.2 } }}
      />
      
      {/* Trailing Glow Ring */}
      <motion.div
        className="fixed top-0 left-0 w-12 h-12 border border-cyan-400/50 rounded-full pointer-events-none z-[9998] shadow-[0_0_20px_rgba(34,211,238,0.2)]"
        style={{
          x: glowX,
          y: glowY,
          translateX: '-50%',
          translateY: '-50%',
          opacity: isVisible ? 1 : 0
        }}
        transition={{ opacity: { duration: 0.3 } }}
      />
    </>
  )
}
