
export type SupportedFileType = 'image' | 'audio' | 'video'

export interface FileMetadata {
  name: string
  size: number
  type: SupportedFileType
  mimeType: string
  uploadedAt: Date
}

export type Classification = 'Real' | 'Fake'
export type RiskLevel = 'Low' | 'Medium' | 'High'

export interface DetectionResponse {
  classification: Classification
  confidence: number
  riskLevel: RiskLevel
  processingTime?: number
  details?: string
  modelVersion?: string
}

export interface APIError {
  code: string
  message: string
  details?: Record<string, unknown>
}

export interface DetectionHistoryItem {
  id: string
  fileMetadata: FileMetadata
  result: DetectionResponse
  timestamp: number
}

export interface DetectionState {
  isLoading: boolean
  error: string | null
  result: DetectionResponse | null
  uploadedFile: FileMetadata | null
}
