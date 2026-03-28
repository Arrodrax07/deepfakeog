'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'

interface AnimatedUnderlineProps {
  children: ReactNode
  isActive?: boolean
  className?: string
}

export function AnimatedUnderline({
  children,
  isActive = false,
  className = '',
}: AnimatedUnderlineProps) {
  return (
    <motion.div className={`relative ${className}`}>
      {children}
      <motion.div
        className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-purple-500 to-cyan-400"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: isActive ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        style={{ originX: 0 }}
      />
    </motion.div>
  )
}
