'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'

export function Preloader({ onComplete }: { onComplete?: () => void }) {
  const [loading, setLoading] = useState(true)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer)
          setTimeout(() => {
            setLoading(false)
            if (onComplete) onComplete()
          }, 500)
          return 100
        }
        return prev + Math.random() * 20
      })
    }, 150)

    return () => clearInterval(timer)
  }, [onComplete])

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#000000]"
          exit={{ opacity: 0, transition: { duration: 1, ease: 'easeInOut' } }}
          suppressHydrationWarning
        >
          {}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,163,255,0.05)_0%,transparent_70%)]" />
          
          {}
          <div className="absolute inset-0 opacity-20" 
               style={{ backgroundImage: 'linear-gradient(rgba(0, 163, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 163, 255, 0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

          <div className="relative flex flex-col items-center gap-8">
            {}
            <motion.div
              className="relative"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1 }}
            >
              <motion.h1 
                className="text-4xl md:text-6xl font-bold tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-white to-purple-500"
              >
                DEEPGUARD
              </motion.h1>
              <motion.div 
                className="absolute -inset-4 bg-cyan-400/20 blur-2xl rounded-full"
                animate={{ opacity: [0.2, 0.5, 0.2] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </motion.div>

            {}
            <div className="w-64 md:w-96 h-[2px] bg-white/10 rounded-full overflow-hidden relative">
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400 to-transparent w-full h-full"
                style={{ x: `${progress - 100}%` }}
              />
              <motion.div
                className="h-full bg-cyan-400 shadow-[0_0_15px_rgba(0,163,255,0.8)]"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="flex flex-col items-center gap-2">
              <motion.p 
                className="text-[10px] md:text-xs tracking-[0.5em] font-medium text-cyan-400/60 uppercase"
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                Initializing Core Systems
              </motion.p>
              <p className="text-[10px] font-mono text-white/30">
                {Math.round(progress)}%
              </p>
            </div>
          </div>

          {}
          <motion.div 
            className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-4 opacity-20"
          >
            {[0, 1, 2].map(i => (
              <div key={i} className="w-px h-8 bg-cyan-400" />
            ))}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
