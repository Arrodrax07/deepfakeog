'use client'

import { CheckCircle, AlertTriangle, Clock, TrendingUp, Info } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { CircularGauge } from './CircularGauge'

export interface DetectionResult {
  classification: 'Real' | 'Fake'
  confidence: number
  riskLevel: 'Low' | 'Medium' | 'High'
  processingTime: number
  details?: string
}

interface ResultsDisplayProps {
  result: DetectionResult
}

export function ResultsDisplay({ result }: ResultsDisplayProps) {
  const [showTooltip, setShowTooltip] = useState(false)
  const isReal = result.classification === 'Real'
  const riskColors = {
    Low: 'text-green-400 bg-green-500/10 border-green-500/30',
    Medium: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
    High: 'text-red-400 bg-red-500/10 border-red-500/30',
  }

  const riskBgColors = {
    Low: 'bg-green-500/20',
    Medium: 'bg-yellow-500/20',
    High: 'bg-red-500/20',
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: 'easeOut' },
    },
  }

  return (
    <motion.div
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      {}
      <motion.div
        variants={itemVariants}
        className={`rounded-xl border p-8 backdrop-blur-sm transition-all overflow-hidden relative ${
          isReal
            ? 'border-green-500/30 bg-gradient-to-br from-green-500/10 to-green-500/5'
            : 'border-red-500/30 bg-gradient-to-br from-red-500/10 to-red-500/5'
        }`}
        whileHover={{ y: -4 }}
        transition={{ duration: 0.3 }}
      >
        {}
        <div className="absolute inset-0 opacity-30">
          <motion.div
            className={`absolute inset-0 blur-2xl ${
              isReal ? 'bg-green-500' : 'bg-red-500'
            }`}
            animate={{
              opacity: [0.1, 0.2, 0.1],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        </div>

        <div className="relative flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-4 flex-1">
            <motion.div
              className="flex items-center gap-3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {isReal ? (
                  <CheckCircle className="h-8 w-8 text-green-400" />
                ) : (
                  <AlertTriangle className="h-8 w-8 text-red-400" />
                )}
              </motion.div>
              <h2 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
                {result.classification}
              </h2>
            </motion.div>
            <motion.p
              className="text-lg text-slate-300 leading-relaxed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              {isReal
                ? 'This content appears to be authentic and unmanipulated. No significant signs of synthetic generation or manipulation were detected.'
                : 'This content has been identified as a deepfake or manipulated media. The model detected artifacts consistent with synthetic generation techniques.'}
            </motion.p>
          </div>

          {}
          <motion.div
            className="flex-shrink-0 w-full lg:w-auto flex justify-center lg:justify-end"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <CircularGauge
              value={result.confidence}
              isReal={isReal}
            />
          </motion.div>
        </div>
      </motion.div>

      {}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {}
        <motion.div
          variants={itemVariants}
          className={`rounded-lg border p-6 backdrop-blur-sm transition-all ${riskColors[result.riskLevel]}`}
          whileHover={{ y: -2, scale: 1.02 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="h-4 w-4" />
            <p className="text-xs font-semibold uppercase tracking-wider">
              Risk Level
            </p>
          </div>
          <div className="space-y-3">
            <motion.span
              className="text-2xl font-bold block"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              {result.riskLevel}
            </motion.span>
            <div className={`h-2 w-full rounded-full ${riskBgColors[result.riskLevel]}`}>
              <motion.div
                className={`h-full rounded-full ${
                  result.riskLevel === 'Low'
                    ? 'bg-green-500 shadow-lg shadow-green-500/50'
                    : result.riskLevel === 'Medium'
                    ? 'bg-yellow-500 shadow-lg shadow-yellow-500/50'
                    : 'bg-red-500 shadow-lg shadow-red-500/50'
                }`}
                initial={{ width: 0 }}
                animate={{
                  width:
                    result.riskLevel === 'Low'
                      ? '33%'
                      : result.riskLevel === 'Medium'
                      ? '66%'
                      : '100%',
                }}
                transition={{ duration: 1, delay: 0.4, ease: 'easeOut' }}
              />
            </div>
          </div>

          {}
          {result.riskLevel === 'High' && (
            <motion.div
              className="absolute inset-0 rounded-lg border border-red-400"
              animate={{
                opacity: [0.3, 0.6, 0.3],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
              }}
            />
          )}
        </motion.div>

        {}
        <motion.div
          variants={itemVariants}
          className="rounded-lg border border-purple-500/30 bg-gradient-to-br from-slate-900/70 to-slate-900/30 p-6 backdrop-blur-sm transition-all relative overflow-hidden"
          whileHover={{ y: -2, scale: 1.02 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-center gap-2 mb-3">
            <div className="relative">
              <Info
                className="h-4 w-4 text-slate-400 cursor-help"
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
              />
              {showTooltip && (
                <motion.div
                  className="absolute bottom-full left-0 w-48 bg-slate-800 border border-slate-700 rounded-lg p-3 mb-2 text-xs text-slate-300 z-50 shadow-lg"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  Model confidence represents the probability assigned by the detection model to this specific prediction. It does not reflect overall system accuracy across all media types.
                </motion.div>
              )}
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Model Confidence
            </p>
          </div>
          <motion.div
            className="flex items-end gap-2 mb-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <span className="text-3xl font-bold text-purple-400">
              {result.confidence.toFixed(1)}%
            </span>
          </motion.div>
          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-purple-500 via-purple-400 to-cyan-400 shadow-lg shadow-purple-500/50"
              initial={{ width: 0 }}
              animate={{ width: `${result.confidence}%` }}
              transition={{ duration: 1.2, delay: 0.3, ease: 'easeOut' }}
            />
          </div>
        </motion.div>

        {}
        <motion.div
          variants={itemVariants}
          className="rounded-lg border border-cyan-500/30 bg-gradient-to-br from-slate-900/70 to-slate-900/30 p-6 backdrop-blur-sm transition-all"
          whileHover={{ y: -2, scale: 1.02 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-center gap-2 mb-3">
            <Clock className="h-4 w-4 text-cyan-400" />
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Processing Time
            </p>
          </div>
          <motion.p
            className="text-3xl font-bold text-cyan-400"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            {result.processingTime.toFixed(2)}s
          </motion.p>
          <p className="text-xs text-slate-500 mt-2">Analysis duration</p>
        </motion.div>
      </motion.div>

      {}
      {result.details && (
        <motion.div
          variants={itemVariants}
          className="rounded-lg border border-purple-500/20 bg-gradient-to-br from-slate-900/50 to-slate-900/20 p-6 backdrop-blur-sm"
          whileHover={{ y: -2 }}
          transition={{ duration: 0.3 }}
        >
          <motion.h3
            className="text-sm font-semibold uppercase tracking-wider text-slate-300 mb-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            Technical Analysis
          </motion.h3>
          <motion.p
            className="text-slate-400 leading-relaxed text-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            {result.details}
          </motion.p>
        </motion.div>
      )}
    </motion.div>
  )
}
