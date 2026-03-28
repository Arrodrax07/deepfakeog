'use client'

import React from 'react'
import { useState, useRef } from 'react'
import { Upload, ImageIcon, Music, Video, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { HolographicScan } from './HolographicScan'

interface FileUploadProps {
  onFileSelect: (file: File) => void
  isLoading?: boolean
}

export function FileUpload({ onFileSelect, isLoading = false }: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false)
  const [showScan, setShowScan] = useState(false)
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<{ type: string; url: string } | null>(null)
  const rippleIdRef = useRef(0)

  const acceptedFormats = {
    image: '.jpg,.jpeg,.png',
    audio: '.wav,.mp3,.m4a,.ogg',
    video: '.mp4,.avi,.mov',
  }

  const getFileType = (file: File) => {
    if (file.type.startsWith('image')) return 'image'
    if (file.type.startsWith('audio')) return 'audio'
    if (file.type.startsWith('video')) return 'video'
    return null
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const rect = (e.target as HTMLElement).getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    createRipple(x, y)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0]
      if (getFileType(file)) {
        handleFileSelect(file)
      }
    }
  }

  const createRipple = (x: number, y: number) => {
    const id = rippleIdRef.current++
    setRipples((prev) => [...prev, { id, x, y }])
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id))
    }, 600)
  }

  const handleFileSelect = (file: File) => {
    const fileType = getFileType(file)
    if (!fileType) return

    const url = URL.createObjectURL(file)
    setPreview({ type: fileType, url })

    setShowScan(true)
    setTimeout(() => setShowScan(false), 2000)

    onFileSelect(file)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0])
    }
  }

  return (
    <div className="w-full space-y-4">
      <HolographicScan show={showScan} />

      <motion.div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`relative rounded-xl border border-dashed transition-all duration-300 p-4 cursor-pointer overflow-hidden group ${dragActive
          ? 'border-purple-500 bg-purple-500/10'
          : 'border-purple-500/30 bg-slate-900/50 hover:border-purple-500/50'
          }`}
        animate={dragActive ? { scale: 1.01 } : { scale: 1 }}
        transition={{ duration: 0.2 }}
        whileHover={{ borderColor: dragActive ? undefined : 'rgba(168, 85, 247, 0.4)' }}
      >
        {}
        <AnimatePresence>
          {ripples.map((ripple) => (
            <motion.div
              key={ripple.id}
              className="absolute rounded-full border border-purple-400/30 pointer-events-none"
              initial={{
                width: 0,
                height: 0,
                opacity: 1,
                left: ripple.x,
                top: ripple.y,
              }}
              animate={{
                width: 100,
                height: 100,
                opacity: 0,
                left: ripple.x - 50,
                top: ripple.y - 50,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          ))}
        </AnimatePresence>
        {}
        {dragActive && (
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-cyan-500/5 to-purple-500/5"
            animate={{
              x: ['-100%', '100%'],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        )}

        <input
          ref={fileInputRef}
          type="file"
          onChange={handleChange}
          accept={Object.values(acceptedFormats).join(',')}
          className="hidden"
          disabled={isLoading}
        />

        <motion.div
          className="flex flex-col items-center justify-center gap-1.5 relative z-10 w-full h-full"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className={`relative w-full h-full min-h-[400px] flex flex-col items-center justify-center p-12 transition-all duration-700 ${dragActive ? 'opacity-100' : 'opacity-80'}`}>
            {}
            <div className="absolute top-0 left-0 w-16 h-16 border-t-4 border-l-4 border-purple-500/30 rounded-tl-3xl group-hover:w-24 group-hover:h-24 transition-all duration-500" />
            <div className="absolute bottom-0 right-0 w-16 h-16 border-b-4 border-r-4 border-cyan-500/30 rounded-br-3xl group-hover:w-24 group-hover:h-24 transition-all duration-500" />

            <div className="relative mb-10">
              <div className="absolute inset-0 bg-purple-500/20 rounded-full blur-2xl group-hover:bg-purple-500/40 transition-all duration-700" />
              <div className={`p-10 rounded-3xl bg-slate-900 border border-purple-500/30 shadow-[0_0_40px_rgba(168,85,247,0.2)] group-hover:scale-110 group-hover:rotate-6 transition-all duration-700 ${dragActive ? 'scale-110 shadow-[0_0_60px_rgba(168,85,247,0.4)]' : ''}`}>
                <Upload className="h-16 w-16 text-purple-400" strokeWidth={1.5} />
              </div>
            </div>

            <div className="text-center space-y-6">
              <div className="flex flex-col items-center gap-3">
                <span className="text-[20px] lg:text-[24px] font-bold text-white tracking-widest group-hover:tracking-wider transition-all duration-700">
                  Select Media to Analyze
                </span>
                <div className="h-[2px] w-48 bg-gradient-to-r from-transparent via-purple-500/30 to-transparent" />
              </div>
              <p className="text-[14px] font-semibold text-slate-500 tracking-wider">
                IMAGE 
              </p>
              <div className="flex items-center justify-center gap-6 pt-6">
                <span className="h-[1px] w-16 bg-white/10" />
                <span className="text-[12px] font-semibold text-purple-400 group-hover:text-cyan-400 transition-colors tracking-widest">OR INITIALIZE BROWSER SYSTEM</span>
                <span className="h-[1px] w-16 bg-white/10" />
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {preview && (
        <motion.div
          className="mt-6 rounded-lg border border-purple-500/30 bg-gradient-to-br from-slate-900/50 to-slate-900/30 p-6 backdrop-blur-sm overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <motion.div
            className="flex items-center justify-between mb-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              Preview_Buffer
            </p>
            <motion.button
              onClick={() => setPreview(null)}
              className="text-slate-400 hover:text-slate-200 transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <X className="h-4 w-4" />
            </motion.button>
          </motion.div>

          <motion.div
            className="relative rounded-lg overflow-hidden border border-purple-500/20"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.15 }}
          >
            {preview.type === 'image' && (
              <img
                src={preview.url || '/placeholder.svg'}
                alt="Preview"
                className="max-h-64 w-full object-cover"
              />
            )}
            {preview.type === 'audio' && (
              <div className="bg-gradient-to-br from-purple-500/20 to-cyan-500/20 p-8 flex flex-col items-center justify-center min-h-64">
                <motion.div
                  className="mb-4"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Music className="h-12 w-12 text-purple-400" />
                </motion.div>
                <p className="text-slate-400 text-sm mb-4 font-black uppercase tracking-widest">Audio_Trace</p>
                <audio
                  src={preview.url}
                  controls
                  className="w-full"
                />
              </div>
            )}
            {preview.type === 'video' && (
              <video
                src={preview.url}
                controls
                className="max-h-64 w-full"
              />
            )}
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}
