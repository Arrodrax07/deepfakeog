import type { SupportedFileType } from '@/types'

export function getFileType(file: File): SupportedFileType | null {
  if (file.type.startsWith('image')) return 'image'
  if (file.type.startsWith('audio')) return 'audio'
  if (file.type.startsWith('video')) return 'video'
  return null
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

export function formatTime(seconds: number): string {
  if (seconds < 1) {
    return `${Math.round(seconds * 1000)}ms`
  }
  return `${seconds.toFixed(2)}s`
}

export function getConfidenceLevel(confidence: number): string {
  if (confidence >= 90) return 'Very High'
  if (confidence >= 75) return 'High'
  if (confidence >= 60) return 'Medium'
  if (confidence >= 45) return 'Low'
  return 'Very Low'
}

export function getRiskColor(riskLevel: string): string {
  const colors: Record<string, string> = {
    Low: 'text-green-400 bg-green-500/10',
    Medium: 'text-yellow-400 bg-yellow-500/10',
    High: 'text-red-400 bg-red-500/10',
  }
  return colors[riskLevel] || colors.Medium
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export function formatDate(date: Date | number): string {
  const d = date instanceof Date ? date : new Date(date)
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function validateFile(
  file: File,
  maxSizeMB: number = 500
): { valid: boolean; error?: string } {
  const supportedTypes = ['image/jpeg', 'image/png', 'audio/mpeg', 'audio/wav', 'video/mp4']
  const maxBytes = maxSizeMB * 1024 * 1024

  if (!getFileType(file)) {
    return { valid: false, error: 'Unsupported file type' }
  }

  if (file.size > maxBytes) {
    return {
      valid: false,
      error: `File size exceeds ${maxSizeMB}MB limit`,
    }
  }

  return { valid: true }
}
