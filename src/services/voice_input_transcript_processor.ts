export interface TranscriptSegment {
  text: string
  confidence: number
  startMs: number
  endMs: number
}

export interface ProcessedTranscript {
  text: string
  segments: TranscriptSegment[]
  averageConfidence: number
  durationMs: number
  wordCount: number
  isEmpty: boolean
}

export interface TranscriptProcessorConfig {
  minConfidence?: number
}

export class VoiceInputTranscriptProcessor {
  private readonly minConfidence: number

  constructor(config: TranscriptProcessorConfig = {}) {
    this.minConfidence = config.minConfidence ?? 0
  }

  process(segments: TranscriptSegment[]): ProcessedTranscript {
    if (segments.length === 0) {
      return {
        text: '',
        segments: [],
        averageConfidence: 0,
        durationMs: 0,
        wordCount: 0,
        isEmpty: true,
      }
    }

    const filtered = segments.filter(s => s.confidence >= this.minConfidence)

    const rawText = filtered.map(s => s.text.trim()).filter(Boolean).join(' ')
    const normalized = rawText.replace(/\s+/g, ' ').trim()
    const capitalized = normalized.length > 0
      ? normalized[0].toUpperCase() + normalized.slice(1)
      : normalized

    const avgConf = filtered.length > 0
      ? filtered.reduce((sum, s) => sum + s.confidence, 0) / filtered.length
      : 0

    const firstStart = segments[0].startMs
    const lastEnd = segments[segments.length - 1].endMs
    const durationMs = lastEnd - firstStart

    const wordCount = capitalized.length > 0 ? capitalized.split(/\s+/).length : 0

    return {
      text: capitalized,
      segments: filtered,
      averageConfidence: Math.round(avgConf * 1e10) / 1e10,
      durationMs,
      wordCount,
      isEmpty: capitalized.length === 0,
    }
  }
}
