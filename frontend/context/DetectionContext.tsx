'use client'

import React, { useEffect, useCallback } from "react"

import { createContext, useContext, useState } from 'react'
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
const STORAGE_KEY = "dg_history"

export function DetectionProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory] = useState<DetectionHistory[]>([])
  const [isHydrated, setIsHydrated] = useState(false)

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setHistory(parsed.slice(0, 49))
        }
      }
    } catch {
      // ignore parse errors
    }
    setIsHydrated(true)
  }, [])

  // Persist to localStorage whenever history changes (after hydration)
  useEffect(() => {
    if (!isHydrated) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
    } catch {
      // ignore storage errors
    }
  }, [history, isHydrated])

  const addToHistory = useCallback((detection: DetectionHistory) => {
    setHistory((prev) => {
      const next = [detection, ...prev.slice(0, 49)]
      return next
    })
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
