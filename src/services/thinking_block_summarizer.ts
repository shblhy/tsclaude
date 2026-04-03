const CONCLUSION_WORDS = ['therefore', 'thus', 'hence', 'so', 'conclude', 'result', 'finally', 'ultimately'];

export class ThinkingBlockSummarizer {
  summarize(thinking: string, maxLength: number): string {
    if (thinking.length <= maxLength) return thinking;
    return thinking.slice(0, maxLength - 3) + '...';
  }

  extractKeyInsights(thinking: string): string[] {
    if (!thinking) return [];
    const sentences = thinking.split(/[.!?]+/).map(s => s.trim()).filter(Boolean);
    return sentences.filter(s => CONCLUSION_WORDS.some(w => s.toLowerCase().includes(w)));
  }

  getTokenCount(text: string): number {
    if (!text) return 0;
    return Math.ceil(text.length / 4);
  }

  isSignificant(thinking: string, threshold = 100): boolean {
    return thinking.length >= threshold;
  }

  formatForDisplay(thinking: string): string {
    return `[Thinking]\n${thinking}`;
  }
}
