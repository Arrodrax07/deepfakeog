'use client'

import { motion } from 'framer-motion'

export function DataStream() {
  const packets = Array.from({ length: 5 }, (_, i) => i)

  return (
    <div className="relative w-full h-32 overflow-hidden rounded-lg border border-purple-500/20 bg-slate-900/50">
      {}
      <div className="absolute inset-0 opacity-20">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id="grid"
              width="20"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 20 0 L 0 0 0 20"
                fill="none"
                stroke="rgba(168, 85, 247, 0.3)"
                strokeWidth="0.5"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {}
      {packets.map((i) => (
        <motion.div
          key={i}
          className="absolute h-1 bg-gradient-to-r from-purple-500 via-cyan-400 to-purple-500 rounded-full"
          initial={{ left: '-20px', width: '20px' }}
          animate={{ left: ['0%', '100%'] }}
          transition={{
            duration: 3,
            repeat: Infinity,
            delay: i * 0.5,
            ease: 'linear',
          }}
          style={{
            top: `${20 + i * 16}px`,
            boxShadow: 'rgba(168, 85, 247, 0.8) 0 0 10px',
          }}
        />
      ))}

      {}
      <motion.div
        className="absolute top-0 bottom-0 w-0.5 bg-gradient-to-b from-cyan-400 via-cyan-500 to-transparent"
        animate={{ left: ['0%', '100%'] }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{
          boxShadow: '0 0 15px rgba(34, 211, 238, 0.8)',
        }}
      />

      {}
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        animate={{ opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <span className="text-xs font-semibold text-cyan-400">
          Analyzing...
        </span>
      </motion.div>
    </div>
  )
}
