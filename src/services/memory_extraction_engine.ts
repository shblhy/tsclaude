export enum MemoryKind {
  PREFERENCE = 'PREFERENCE',
  FACT = 'FACT',
  INSTRUCTION = 'INSTRUCTION',
}

export interface ExtractedMemory {
  kind: MemoryKind
  text: string
  confidence: number
}

const PREFERENCE_PATTERNS = [
  /\bi prefer\b/i,
  /\bi like\b/i,
  /\bi always use\b/i,
  /\bi love\b/i,
  /\bi dislike\b/i,
]

const INSTRUCTION_PATTERNS = [
  /\balways\b/i,
  /\bnever\b/i,
  /\bmake sure\b/i,
  /\bplease use\b/i,
  /\buse\b.*(in all|for all|everywhere)/i,
]

const FACT_PATTERNS = [
  /\bmy name is\b/i,
  /\bi (am|work at|live in|use)\b/i,
  /\bmy (project|company|team)\b/i,
]

function detectKind(text: string): { kind: MemoryKind; confidence: number } | null {
  for (const p of INSTRUCTION_PATTERNS) {
    if (p.test(text)) return { kind: MemoryKind.INSTRUCTION, confidence: 0.85 }
  }
  for (const p of PREFERENCE_PATTERNS) {
    if (p.test(text)) return { kind: MemoryKind.PREFERENCE, confidence: 0.80 }
  }
  for (const p of FACT_PATTERNS) {
    if (p.test(text)) return { kind: MemoryKind.FACT, confidence: 0.75 }
  }
  return null
}

export class MemoryExtractionEngine {
  private memories: ExtractedMemory[] = []

  extract(text: string): ExtractedMemory[] {
    if (!text.trim()) return []

    const sentences = text.split(/[.!?]+/).map(s => s.trim()).filter(Boolean)
    const extracted: ExtractedMemory[] = []

    for (const sentence of sentences) {
      const detected = detectKind(sentence)
      if (detected) {
        const memory: ExtractedMemory = {
          kind: detected.kind,
          text: sentence,
          confidence: detected.confidence,
        }
        if (!this.memories.some(m => m.text === memory.text)) {
          this.memories.push(memory)
        }
        extracted.push(memory)
      }
    }

    return extracted
  }

  allMemories(): ExtractedMemory[] {
    return [...this.memories]
  }

  filterByKind(kind: MemoryKind): ExtractedMemory[] {
    return this.memories.filter(m => m.kind === kind)
  }

  topMemories(n: number): ExtractedMemory[] {
    return [...this.memories]
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, n)
  }

  clear(): void {
    this.memories = []
  }
}
