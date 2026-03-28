'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

interface CircularGaugeProps {
  value: number
  isReal: boolean
}

export function CircularGauge({ value, isReal }: CircularGaugeProps) {
  const [animatedValue, setAnimatedValue] = useState(0)
  const radius = 45
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (animatedValue / 100) * circumference
  const color = isReal ? '#22c55e' : '#ef4444'

  useEffect(() => {
    
    const duration = 1200
    const startTime = Date.now()

    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)

      const easeOutQuad = 1 - (1 - progress) * (1 - progress)
      setAnimatedValue(value * easeOutQuad)

      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }

    animate()
  }, [value])

  return (
    <motion.div
      className="flex flex-col items-center"
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <div className="relative w-32 h-32">
        <svg
          className="w-full h-full -rotate-90"
          viewBox="0 0 120 120"
        >
          {}
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="rgba(148, 163, 184, 0.2)"
            strokeWidth="8"
          />
          {}
          <motion.circle
            cx="60"
            cy="60"
            r={radius + 2}
            fill="none"
            stroke={color}
            strokeWidth="6"
            opacity="0.3"
            initial={{ strokeDasharray: circumference, strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: strokeDashoffset * 0.8 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
          {}
          <motion.circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: strokeDashoffset }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            style={{
              filter: `drop-shadow(0 0 15px ${color})`,
            }}
          />
        </svg>

        {}
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <div className="text-center">
            <motion.p
              className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              {animatedValue.toFixed(0)}%
            </motion.p>
            <motion.p
              className="text-xs text-slate-400 uppercase tracking-wider mt-1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              Model Confidence
            </motion.p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
