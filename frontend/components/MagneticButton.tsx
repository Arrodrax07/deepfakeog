'use client'

import React from "react"

import { useRef, useState } from 'react'
import { motion } from 'framer-motion'

interface MagneticButtonProps {
  children: React.ReactNode
  onClick?: () => void
  className?: string
  variant?: 'primary' | 'secondary'
}

export function MagneticButton({
  children,
  onClick,
  className = '',
  variant = 'primary',
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null)
  const [position, setPosition] = useState({ x: 0, y: 0 })

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!ref.current) return

    const button = ref.current.getBoundingClientRect()
    const centerX = button.left + button.width / 2
    const centerY = button.top + button.height / 2

    const distance = 100
    const angle = Math.atan2(e.clientY - centerY, e.clientX - centerX)
    const x = Math.cos(angle) * distance * 0.3
    const y = Math.sin(angle) * distance * 0.3

    setPosition({ x, y })
  }

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 })
  }

  const baseStyles = {
    primary:
      'bg-gradient-to-r from-purple-600 to-purple-500 text-slate-100 hover:shadow-lg hover:shadow-purple-500/50',
    secondary:
      'border border-purple-500/30 text-slate-100 hover:border-purple-500/50 hover:bg-purple-500/10',
  }

  return (
    <motion.button
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={`relative rounded-lg px-8 py-3 font-semibold transition-all duration-300 overflow-hidden gpu-accelerated ${baseStyles[variant]} ${className}`}
      animate={position}
      transition={{ type: 'spring', stiffness: 150, damping: 15 }}
      whileHover={{
        scale: 1.05,
      }}
      whileTap={{
        scale: 0.95,
      }}
    >
      {}
      {variant === 'primary' && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-purple-500 opacity-0 group-hover:opacity-100"
          animate={{
            backgroundPosition: ['0%', '100%'],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      )}

      <span className="relative flex items-center justify-center gap-2">{children}</span>
    </motion.button>
  )
}
