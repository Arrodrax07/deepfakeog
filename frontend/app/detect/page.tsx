'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Navbar } from '@/components/Navbar'
import { FileUpload } from '@/components/FileUpload'
import { ResultsDisplay, type DetectionResult } from '@/components/ResultsDisplay'
import { LoadingAnimation } from '@/components/LoadingAnimation'
import { ErrorState } from '@/components/ErrorState'
import { NeuralNetworkBg } from '@/components/NeuralNetworkBg'
import { CursorTrail } from '@/components/CursorTrail'
import { GlassmorphicCard } from '@/components/GlassmorphicCard'
import { uploadAndDetect } from '@/services/apiService'
import { useDetectionContext } from '@/context/DetectionContext'

export default function DetectPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<DetectionResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [mounted, setMounted] = useState(false)
  const { addToHistory } = useDetectionContext()

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleFileSelect = async (file: File) => {
    setUploadedFile(file)
    setError(null)
    setResult(null)
    setIsLoading(true)

    try {
      const { result: detectionResult, raw } = await uploadAndDetect(file)
      setResult(detectionResult)

      // Add to detection history
      addToHistory({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        fileName: raw.filename || file.name,
        fileType: raw.modality || 'unknown',
        timestamp: Date.now(),
        classification: detectionResult.classification,
        confidence: detectionResult.confidence,
        riskLevel: detectionResult.riskLevel,
        processingTime: detectionResult.processingTime,
        details: detectionResult.details,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during detection')
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setResult(null)
    setError(null)
    setUploadedFile(null)
  }

  if (!mounted) {
    return (
      <div className="min-h-screen bg-slate-950 relative overflow-hidden" suppressHydrationWarning>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 relative overflow-hidden" suppressHydrationWarning>
      <NeuralNetworkBg />
      <CursorTrail />

      <Navbar />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16 z-10" suppressHydrationWarning>
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          suppressHydrationWarning
        >
          <div className="inline-block px-4 py-1.5 rounded-full border border-purple-500/20 bg-purple-500/5 text-purple-400 text-[14px] font-semibold mb-6 tracking-widest">
            ANALYSIS CLUSTER 01
          </div>
          <h1 className="text-5xl lg:text-6xl font-bold text-white mb-6 tracking-tight opacity-90">
            MEDIA <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">DETECTION</span>
          </h1>
          <p className="text-base lg:text-lg text-slate-400 max-w-2xl mx-auto tracking-wide font-medium leading-relaxed">
            DeepGuard leverages cutting-edge cross-frame neural autocorrelation to identify synthetic anomalies with laboratory precision.
          </p>
        </motion.div>

        <div className="max-w-2xl mx-auto" suppressHydrationWarning>
          {!result && !isLoading && (
            <motion.div
              className="space-y-12"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <FileUpload onFileSelect={handleFileSelect} isLoading={isLoading} />

              <motion.div
                className="grid grid-cols-1 md:grid-cols-3 gap-6"
                variants={{
                  hidden: { opacity: 0 },
                  show: {
                    opacity: 1,
                    transition: {
                      staggerChildren: 0.1,
                    },
                  },
                }}
                initial="hidden"
                animate="show"
                suppressHydrationWarning
              >
                {[
                  {
                    title: 'IMAGE_SCAN',
                    description: 'Neural attribute extraction and forgery assessment.',
                  },
                  {
                    title: 'AUDIO_TRACE',
                    description: 'Spectral DNA matching and frequency analysis.',
                  },
                  {
                    title: 'VIDEO_NODE',
                    description: 'Temporal pattern correlation and artifact detection.',
                  },
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    variants={{
                      hidden: { opacity: 0, y: 10 },
                      show: { opacity: 1, y: 0 },
                    }}
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.3 }}
                  >
                    <GlassmorphicCard glowColor={i === 0 ? 'purple' : i === 1 ? 'cyan' : 'pink'} animated={true} className="h-full">
                      <h3 className="font-black text-white text-[12px] mb-3 uppercase tracking-widest leading-none">
                        {item.title}
                      </h3>
                      <p className="text-[10px] text-slate-500 font-bold leading-relaxed tracking-widest uppercase">
                        {item.description}
                      </p>
                    </GlassmorphicCard>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          )}

          {isLoading && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
            >
              <GlassmorphicCard className="p-16" glowColor="purple" animated={true}>
                <LoadingAnimation />
              </GlassmorphicCard>
            </motion.div>
          )}

          {result && !isLoading && (
            <motion.div
              className="space-y-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <ResultsDisplay result={result} />

              <motion.div
                className="flex flex-col sm:flex-row gap-4 justify-center items-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                <motion.button
                  onClick={handleReset}
                  className="rounded-lg border border-purple-500/30 px-8 py-3 font-semibold text-slate-100 transition-all duration-300 hover:border-purple-400 hover:bg-purple-500/10"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Analyze Another File
                </motion.button>

                {uploadedFile && (
                  <motion.div
                    className="text-sm text-slate-400 flex items-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                  >
                    <span className="text-slate-500">File: {uploadedFile.name}</span>
                  </motion.div>
                )}
              </motion.div>
            </motion.div>
          )}

          {error && (
            <ErrorState
              title="Detection Error"
              message={error}
              onRetry={handleReset}
              errorType="server-error"
            />
          )}
        </div>
      </div>
    </div>
  )
}