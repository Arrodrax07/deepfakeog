import type { DetectionResult } from '@/components/ResultsDisplay'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || ''

export async function uploadAndDetect(file: File): Promise<DetectionResult> {
  const formData = new FormData()
  formData.append('file', file)

  try {
    const response = await fetch(`${API_BASE_URL}/detect`, {
      method: 'POST',
      body: formData,
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.detail || `API error: ${response.status}`)
    }

    const data = await response.json()
    
    // Map backend response to frontend DetectionResult
    const classification = data.verdict === 'REAL' ? 'Real' : 'Fake'
    const confidence = (data.score || 0) * 100
    
    // Map risk level based on score
    let riskLevel: 'Low' | 'Medium' | 'High' = 'Low'
    if (data.score > 0.7) riskLevel = 'High'
    else if (data.score > 0.4) riskLevel = 'Medium'

    // Formulate details string from breakdown
    const details = data.breakdown 
      ? Object.entries(data.breakdown)
          .map(([k, v]) => `${k.toUpperCase()}: ${(Number(v) * 100).toFixed(1)}%`)
          .join(' | ')
      : 'No breakdown available.'

    return {
      classification,
      confidence,
      riskLevel,
      processingTime: (data.time_ms || 0) / 1000,
      details,
    }
  } catch (error) {
    console.error('Detection error:', error)
    throw error
  }
}
