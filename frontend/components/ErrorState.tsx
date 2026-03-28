'use client'

import { motion } from 'framer-motion'
import { AlertTriangle, RefreshCw } from 'lucide-react'

interface ErrorStateProps {
  title: string
  message: string
  onRetry?: () => void
  errorType?: 'invalid-file' | 'server-error' | 'network-error'
}

export function ErrorState({
  title,
  message,
  onRetry,
  errorType = 'server-error',
}: ErrorStateProps) {
  const errorIcons = {
    'invalid-file': AlertTriangle,
    'server-error': AlertTriangle,
    'network-error': AlertTriangle,
  }

  const ErrorIcon = errorIcons[errorType]

  return (
    <motion.div
      className="rounded-lg border border-red-500/30 bg-gradient-to-br from-red-500/10 to-red-500/5 p-8 backdrop-blur-sm overflow-hidden relative"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-red-500/5 via-transparent to-red-500/5"
        animate={{
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      <div className="relative z-10 flex gap-4">
        <motion.div
          className="flex-shrink-0 mt-0.5"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <ErrorIcon className="h-6 w-6 text-red-400" />
        </motion.div>

        <div className="flex-1">
          <motion.h3
            className="font-semibold text-red-400 mb-2 text-lg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {title}
          </motion.h3>
          <motion.p
            className="text-sm text-red-300/80 mb-4 leading-relaxed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            {message}
          </motion.p>

          {onRetry && (
            <motion.button
              onClick={onRetry}
              className="inline-flex items-center gap-2 rounded-lg bg-red-500/20 border border-red-500/30 px-4 py-2 text-sm font-medium text-red-400 transition-all hover:bg-red-500/30 hover:border-red-500/50"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  )
}
