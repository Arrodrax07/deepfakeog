import type { DetectionResult } from '@/components/ResultsDisplay'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || ''
const API_KEY = process.env.NEXT_PUBLIC_API_KEY || ''

export interface RawDetectionResult {
  verdict: string
  score: number
  confidence: string
  breakdown: Record<string, number>
  modality: string
  layers_analyzed: string[]
  c2pa_status: string
  filename: string
  file_size_kb: number
  time_ms: number
  media_info: Record<string, unknown>
}

export interface DetectionResponse {
  result: DetectionResult
  raw: RawDetectionResult
}

export async function uploadAndDetect(file: File): Promise<DetectionResponse> {
  const formData = new FormData()
  formData.append('file', file)

  try {
    const headers: HeadersInit = {}
    if (API_KEY) {
      headers['X-API-Key'] = API_KEY
    }

    const response = await fetch(`${API_BASE_URL}/detect`, {
      method: 'POST',
      body: formData,
      headers,
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.detail || `API error: ${response.status}`)
    }

    const data = await response.json()

    const classification = data.verdict === 'REAL' ? 'Real' : 'Fake'
    const confidence = (data.score || 0) * 100

    let riskLevel: 'Low' | 'Medium' | 'High' = 'Low'
    if (data.score > 0.7) riskLevel = 'High'
    else if (data.score > 0.4) riskLevel = 'Medium'

    const details = data.breakdown
      ? Object.entries(data.breakdown)
          .map(([k, v]) => `${k.toUpperCase()}: ${(Number(v) * 100).toFixed(1)}%`)
          .join(' | ')
      : 'No breakdown available.'

    const result: DetectionResult = {
      classification,
      confidence,
      riskLevel,
      processingTime: (data.time_ms || 0) / 1000,
      details,
    }

    const raw: RawDetectionResult = {
      verdict: data.verdict,
      score: data.score,
      confidence: data.confidence,
      breakdown: data.breakdown || {},
      modality: data.modality,
      layers_analyzed: data.layers_analyzed || [],
      c2pa_status: data.c2pa_status || 'not_checked',
      filename: data.filename,
      file_size_kb: data.file_size_kb,
      time_ms: data.time_ms,
      media_info: data.media_info || {},
    }

    return { result, raw }
  } catch (error) {
    console.error('Detection error:', error)
    throw error
  }
}