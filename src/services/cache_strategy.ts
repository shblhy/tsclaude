export class CacheStrategy {
  private hits = 0;
  private misses = 0;

  constructor(private readonly minCacheSize = 1024) {}

  isCacheable(content: string): boolean {
    return content.length >= this.minCacheSize;
  }

  recordHit(): void {
    this.hits++;
  }

  recordMiss(): void {
    this.misses++;
  }

  getHitRate(): number {
    const total = this.hits + this.misses;
    return total === 0 ? 0 : this.hits / total;
  }

  suggestBreakpoints(messages: Array<{ role: string; content: string }>): number[] {
    const breakpoints: number[] = [];
    messages.forEach((msg, idx) => {
      if (msg.role === 'system' && this.isCacheable(msg.content)) {
        breakpoints.push(idx);
      }
    });
    return breakpoints;
  }
}
