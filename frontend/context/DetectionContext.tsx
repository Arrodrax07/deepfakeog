'use client'

import React from "react"

import { createContext, useContext, useState, useCallback } from 'react'
import type { DetectionResult } from '@/components/ResultsDisplay'

export interface DetectionHistory extends DetectionResult {
  id: string
  fileName: string
  fileType: string
  timestamp: number
}

interface DetectionContextType {
  history: DetectionHistory[]
  addToHistory: (detection: DetectionHistory) => void
  clearHistory: () => void
  removeFromHistory: (id: string) => void
}

const DetectionContext = createContext<DetectionContextType | undefined>(undefined)

export function DetectionProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory] = useState<DetectionHistory[]>([])

  const addToHistory = useCallback((detection: DetectionHistory) => {
    setHistory((prev) => [detection, ...prev.slice(0, 49)]) 
  }, [])

  const clearHistory = useCallback(() => {
    setHistory([])
  }, [])

  const removeFromHistory = useCallback((id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id))
  }, [])

  return (
    <DetectionContext.Provider value={{ history, addToHistory, clearHistory, removeFromHistory }}>
      {children}
    </DetectionContext.Provider>
  )
}

export function useDetectionContext() {
  const context = useContext(DetectionContext)
  if (context === undefined) {
    throw new Error('useDetectionContext must be used within DetectionProvider')
  }
  return context
}
