export interface PromptSuggestion {
  text: string
  score: number
}

export class PromptSuggestionRanker {
  private usageCount: Map<string, number> = new Map()

  rank(suggestions: PromptSuggestion[], query?: string): PromptSuggestion[] {
    const boosted = suggestions.map(s => ({
      ...s,
      score: this._boostedScore(s, query),
    }))
    return boosted.sort((a, b) => b.score - a.score)
  }

  top(suggestions: PromptSuggestion[], n: number, query?: string): PromptSuggestion[] {
    return this.rank(suggestions, query).slice(0, n)
  }

  filterByMinScore(suggestions: PromptSuggestion[], minScore: number): PromptSuggestion[] {
    return suggestions.filter(s => s.score >= minScore)
  }

  deduplicate(suggestions: PromptSuggestion[]): PromptSuggestion[] {
    const best = new Map<string, PromptSuggestion>()
    for (const s of suggestions) {
      const existing = best.get(s.text)
      if (!existing || s.score > existing.score) {
        best.set(s.text, s)
      }
    }
    return [...best.values()]
  }

  recordUsed(text: string): void {
    this.usageCount.set(text, (this.usageCount.get(text) ?? 0) + 1)
  }

  private _boostedScore(s: PromptSuggestion, query?: string): number {
    let score = s.score
    const usages = this.usageCount.get(s.text) ?? 0
    if (usages > 0) score += usages * 0.1
    if (query && s.text.toLowerCase().startsWith(query.toLowerCase())) score += 0.3
    return Math.min(1.0, score)
  }
}
