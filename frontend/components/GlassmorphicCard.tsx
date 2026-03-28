'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'

interface GlassmorphicCardProps {
  children: ReactNode
  className?: string
  glowColor?: 'purple' | 'cyan' | 'pink'
  animated?: boolean
}

export function GlassmorphicCard({
  children,
  className = '',
  glowColor = 'purple',
  animated = true,
}: GlassmorphicCardProps) {
  const glowColorMap = {
    purple: 'bg-purple-500/20',
    cyan: 'bg-cyan-500/20',
    pink: 'bg-pink-500/20',
  }

  const glowShadowMap = {
    purple: 'shadow-[0_0_30px_rgba(168,85,247,0.3)]',
    cyan: 'shadow-[0_0_30px_rgba(34,211,238,0.3)]',
    pink: 'shadow-[0_0_30px_rgba(236,72,153,0.3)]',
  }

  return (
    <motion.div
      className={`relative rounded-xl border border-white/10 backdrop-blur-xl ${glowShadowMap[glowColor]} overflow-hidden ${className}`}
      whileHover={animated ? { scale: 1.02 } : undefined}
      transition={{ duration: 0.3 }}
      suppressHydrationWarning
    >
      {}
      <motion.div
        className={`absolute inset-0 rounded-xl ${glowColorMap[glowColor]} pointer-events-none`}
        animate={
          animated
            ? {
              opacity: [0.3, 0.6, 0.3],
            }
            : undefined
        }
        transition={
          animated
            ? {
              duration: 4,
              repeat: Infinity,
              ease: 'easeInOut',
            }
            : undefined
        }
      />

      {}
      {animated && (
        <motion.div
          className="absolute inset-0 rounded-xl pointer-events-none"
          animate={{
            backgroundPosition: ['200%', '-200%'],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'linear',
          }}
          style={{
            background:
              'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)',
            backgroundSize: '200% 100%',
          }}
        />
      )}

      {}
      <div className="relative z-10 bg-gradient-to-br from-slate-900/60 to-slate-900/30 p-6 rounded-xl" suppressHydrationWarning>
        {children}
      </div>
    </motion.div>
  )
}
