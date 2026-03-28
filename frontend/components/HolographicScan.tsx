'use client'

import { motion } from 'framer-motion'

interface HolographicScanProps {
  show: boolean
}

export function HolographicScan({ show }: HolographicScanProps) {
  if (!show) return null

  return (
    <motion.div
      className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {}
      <motion.div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />

      {}
      <motion.div
        className="relative w-64 h-64 border-2 border-cyan-400"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 100 }}
      >
        {}
        {[
          'top-0 left-0',
          'top-0 right-0',
          'bottom-0 left-0',
          'bottom-0 right-0',
        ].map((pos, i) => (
          <div
            key={i}
            className={`absolute w-4 h-4 border-cyan-400 ${
              pos.includes('top') && pos.includes('left')
                ? 'border-r-2 border-b-2'
                : pos.includes('top') && pos.includes('right')
                ? 'border-l-2 border-b-2'
                : pos.includes('bottom') && pos.includes('left')
                ? 'border-r-2 border-t-2'
                : 'border-l-2 border-t-2'
            } ${pos}`}
          />
        ))}

        {}
        <motion.div
          className="absolute inset-0 bg-gradient-to-b from-cyan-400/20 via-transparent to-cyan-400/20"
          animate={{
            y: ['0%', '100%'],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'linear',
          }}
        />

        {}
        <motion.div
          className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-lg shadow-cyan-400/50"
          animate={{
            top: ['0%', '100%'],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'linear',
          }}
        />

        {}
        {[0, 90, 180, 270].map((rotation) => (
          <motion.div
            key={rotation}
            className="absolute w-2 h-2 bg-cyan-400 rounded-full top-0 left-0"
            animate={{
              boxShadow: ['0 0 10px rgba(34, 211, 238, 0.5)', '0 0 20px rgba(34, 211, 238, 1)', '0 0 10px rgba(34, 211, 238, 0.5)'],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              delay: rotation / 90 * 0.4,
            }}
            style={{
              transform: `rotate(${rotation}deg) translateY(-88px)`,
              transformOrigin: 'center center',
            }}
          />
        ))}

        {}
        <motion.div
          className="absolute top-1/2 left-1/2 w-8 h-8 border-2 border-cyan-400 rounded-full -translate-x-1/2 -translate-y-1/2"
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
          }}
        />

        {}
        <motion.div
          className="absolute top-1/2 left-1/2 w-2 h-2 bg-cyan-400 rounded-full -translate-x-1/2 -translate-y-1/2 shadow-lg shadow-cyan-400/50"
          animate={{
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: 1,
            repeat: Infinity,
          }}
        />
      </motion.div>

      {}
      <motion.div
        className="absolute bottom-24 text-center"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <p className="text-cyan-400 font-semibold">Initializing Scan</p>
        <motion.p
          className="text-slate-400 text-sm mt-2"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          Analyzing file...
        </motion.p>
      </motion.div>
    </motion.div>
  )
}
