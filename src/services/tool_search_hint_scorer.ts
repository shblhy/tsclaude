export class ToolSearchHintScorer {
  tokenize(text: string): string[] {
    return text.toLowerCase().split(/\s+/).filter(t => t.length > 0);
  }

  score(query: string, hint: string): number {
    if (!query || !hint) return 0;
    const queryTokens = this.tokenize(query);
    const hintTokens = this.tokenize(hint);
    if (queryTokens.length === 0 || hintTokens.length === 0) return 0;

    let matches = 0;
    for (const qt of queryTokens) {
      if (hintTokens.some(ht => ht.includes(qt) || qt.includes(ht))) {
        matches++;
      }
    }
    if (matches === 0) return 0;
    return matches / Math.max(queryTokens.length, hintTokens.length);
  }

  rank(query: string, hints: string[]): string[] {
    const scored = hints
      .map(h => ({ hint: h, score: this.score(query, h) }))
      .filter(x => x.score > 0)
      .sort((a, b) => b.score - a.score);
    return scored.map(x => x.hint);
  }

  findBestMatch(query: string, hints: string[]): string | null {
    const ranked = this.rank(query, hints);
    return ranked.length > 0 ? ranked[0] : null;
  }
}
