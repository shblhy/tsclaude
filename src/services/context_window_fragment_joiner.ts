export class ContextWindowFragmentJoiner {
  join(fragments: string[], separator = '\n\n'): string {
    return fragments.join(separator);
  }

  split(text: string, maxChunkSize: number): string[] {
    if (!text) return [];
    const chunks: string[] = [];
    for (let i = 0; i < text.length; i += maxChunkSize) {
      chunks.push(text.slice(i, i + maxChunkSize));
    }
    return chunks;
  }

  estimateTokens(text: string): number {
    if (!text) return 0;
    // Rough approximation: 4 chars per token
    return Math.ceil(text.length / 4);
  }

  fitInWindow(fragments: string[], maxTokens: number): string[] {
    if (maxTokens <= 0) return [];
    const result: string[] = [];
    let used = 0;
    for (const frag of fragments) {
      const tokens = this.estimateTokens(frag);
      if (used + tokens <= maxTokens) {
        result.push(frag);
        used += tokens;
      }
    }
    return result;
  }
}
