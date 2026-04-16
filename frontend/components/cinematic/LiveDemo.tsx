'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useRef } from 'react'
import { Upload, FileAudio, FileVideo, Image as ImageIcon, CheckCircle, AlertTriangle, Loader2 } from 'lucide-react'
import { uploadAndDetect } from '@/services/apiService'
import type { DetectionResult } from '@/components/ResultsDisplay'

export function LiveDemo() {
  const [dragActive, setDragActive] = useState(false)
  const [fileStatus, setFileStatus] = useState<'idle' | 'uploading' | 'analyzing' | 'result' | 'error'>('idle')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<DetectionResult | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFile = async (file: File) => {
    setFileStatus('uploading')
    setErrorMessage(null)
    setResult(null)
    setProgress(0)

    // Simulate upload progress for UI feel
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 95) {
          clearInterval(progressInterval)
          return 95
        }
        return prev + 5
      })
    }, 100)

    try {
      const { result: detectionResult } = await uploadAndDetect(file)
      clearInterval(progressInterval)
      setProgress(100)

      setFileStatus('analyzing')
      // Artificial delay for cinematic effect
      await new Promise(resolve => setTimeout(resolve, 1500))

      setResult(detectionResult)
      setFileStatus('result')
    } catch (err: any) {
      clearInterval(progressInterval)
      setErrorMessage(err.message || 'An unexpected error occurred during analysis.')
      setFileStatus('error')
    }
  }

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  const handleReset = () => {
    setFileStatus('idle')
    setProgress(0)
    setResult(null)
    setErrorMessage(null)
  }

  return (
    <section className="relative w-full py-32 bg-transparent flex flex-col items-center justify-center border-t border-white/5">
      
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(0,163,255,0.05)_0%,transparent_70%)]" />

      <div className="relative z-10 w-full max-w-4xl px-4 flex flex-col items-center text-center">
        <motion.div
           initial={{ opacity: 0, y: 30 }}
           whileInView={{ opacity: 1, y: 0 }}
           viewport={{ once: true }}
           className="mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight mb-4">
            Test the Engine
          </h2>
          <p className="text-white/40 max-w-xl mx-auto">
            Upload a video, image, or audio file. DeepGuard will verify its cryptographic and structural integrity in real-time.
          </p>
        </motion.div>

        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          onChange={onFileChange}
          accept="image/*,video/*,audio/*"
        />

        <motion.div 
          className={`w-full max-w-2xl p-1 md:p-1 rounded-2xl transition-all duration-300 ${dragActive ? 'bg-gradient-to-r from-cyan-400 to-blue-500 shadow-[0_0_30px_rgba(34,211,238,0.5)]' : 'bg-white/5 border border-white/10 hover:border-white/20'}`}
          onDragEnter={() => setDragActive(true)}
          onDragLeave={() => setDragActive(false)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            setDragActive(false)
            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
              handleFile(e.dataTransfer.files[0])
            }
          }}
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
        >
          <div className="w-full min-h-[400px] rounded-xl bg-[#0a0a0a] border border-dashed border-white/20 flex flex-col items-center justify-center p-8 relative overflow-hidden group">
            
            <AnimatePresence mode="wait">
              {fileStatus === 'idle' && (
                <motion.div 
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex flex-col items-center cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="w-20 h-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-cyan-400/10 transition-all duration-300">
                     <Upload className="w-8 h-8 text-cyan-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">Drag & Drop Media</h3>
                  <p className="text-white/40 text-sm mb-6">or click to browse local files.</p>
                  
                  <div className="flex gap-4">
                    <div className="flex items-center gap-2 text-[10px] font-mono tracking-widest text-white/30 uppercase"><FileVideo className="w-3 h-3" /> MP4 / AVI</div>
                    <div className="flex items-center gap-2 text-[10px] font-mono tracking-widest text-white/30 uppercase"><FileAudio className="w-3 h-3" /> WAV / MP3</div>
                    <div className="flex items-center gap-2 text-[10px] font-mono tracking-widest text-white/30 uppercase"><ImageIcon className="w-3 h-3" /> JPG / PNG</div>
                  </div>
                </motion.div>
              )}

              {(fileStatus === 'uploading' || fileStatus === 'analyzing') && (
                <motion.div 
                  key="processing"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center w-full max-w-sm"
                >
                  <div className="relative w-24 h-24 mb-6">
                    <svg className="absolute inset-0 w-full h-full -rotate-90">
                      <circle cx="48" cy="48" r="45" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" />
                      <motion.circle 
                        cx="48" cy="48" r="45" fill="none" stroke="#22d3ee" strokeWidth="2"
                        strokeDasharray="283"
                        animate={{ strokeDashoffset: fileStatus === 'uploading' ? 283 - (progress/100) * 283 : [0, 283, 0] }}
                        transition={fileStatus === 'analyzing' ? { duration: 2, repeat: Infinity, ease: "linear" } : { duration: 0.2 }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center font-mono text-cyan-400 text-sm">
                      {fileStatus === 'uploading' ? `${Math.round(progress)}%` : 'AI'}
                    </div>
                  </div>
                  
                  <h3 className="text-cyan-400 font-mono tracking-widest text-sm mb-2 uppercase text-center">
                    {fileStatus === 'uploading' ? 'Ingesting Media...' : 'Executing Neural Deep-Scan...'}
                  </h3>
                  
                  {fileStatus === 'analyzing' && (
                    <motion.div className="flex gap-1 mt-2">
                       <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                       <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                       <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                    </motion.div>
                  )}
                </motion.div>
              )}

              {fileStatus === 'result' && result && (
                <motion.div 
                  key="result"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center w-full"
                >
                  <div className={`w-full max-w-md p-6 rounded-xl border backdrop-blur-md ${result.classification === 'Fake' ? 'bg-red-500/10 border-red-500/20' : 'bg-green-500/10 border-green-500/20'}`}>
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-center gap-3">
                         {result.classification === 'Fake' ? <AlertTriangle className="w-6 h-6 text-red-500" /> : <CheckCircle className="w-6 h-6 text-green-500" />}
                         <span className={`font-mono tracking-widest text-sm font-bold ${result.classification === 'Fake' ? 'text-red-500' : 'text-green-500'}`}>
                           {result.classification === 'Fake' ? 'DEEPFAKE DETECTED' : 'AUTHENTIC MEDIA'}
                         </span>
                      </div>
                      <span className="text-2xl font-bold text-white">{result.confidence.toFixed(1)}%</span>
                    </div>

                    <div className="space-y-4">
                      <div className="flex justify-between items-end">
                        <span className="text-white/60 text-xs font-mono uppercase">Neural Confidence</span>
                        <span className={`text-xs font-mono ${result.classification === 'Fake' ? 'text-red-400' : 'text-green-400'}`}>
                          {result.classification === 'Fake' ? 'ANOMALY' : 'VERIFIED'}
                        </span>
                      </div>
                      <div className="h-1 w-full bg-white/10 rounded overflow-hidden">
                        <motion.div 
                          className={`h-full ${result.classification === 'Fake' ? 'bg-red-500' : 'bg-green-500'}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${result.confidence}%` }}
                          transition={{ duration: 1 }}
                        />
                      </div>

                      {result.details && (
                        <div className="pt-4 border-t border-white/5">
                           <p className="text-[10px] text-white/40 font-mono uppercase mb-2 tracking-widest">Digital Forensics Trace</p>
                           <p className="text-[11px] text-white/70 font-mono leading-relaxed truncate-3-lines">
                             {result.details}
                           </p>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <button 
                    onClick={handleReset}
                    className="mt-6 px-6 py-2 bg-white/5 hover:bg-white/10 border border-white/20 rounded-full text-white text-sm transition-colors"
                  >
                    Analyze Another File
                  </button>
                </motion.div>
              )}

              {fileStatus === 'error' && (
                <motion.div 
                  key="error"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center text-center p-6"
                >
                  <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">Analysis Failed</h3>
                  <p className="text-white/50 text-sm mb-6 max-w-xs">{errorMessage}</p>
                  <button 
                    onClick={handleReset}
                    className="px-6 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 rounded-full text-red-400 text-sm transition-colors"
                  >
                    Try Again
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </motion.div>
      </div>
    </section>
  )
}
