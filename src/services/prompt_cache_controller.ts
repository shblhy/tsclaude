export interface CacheControllerOptions {
  enabled: boolean;
  maxBreakpoints: number;
}

export interface TokenUsage {
  cache_read_input_tokens: number;
  input_tokens: number;
}

// Relative pricing: cache write costs 1.25x, cache read costs 0.1x vs full input
const CACHE_READ_RATIO = 0.1;

export class PromptCacheController {
  private opts: CacheControllerOptions;
  private hits = 0;
  private misses = 0;

  constructor(opts: CacheControllerOptions) {
    this.opts = opts;
  }

  annotateSystemParts(parts: Record<string, unknown>[]): Record<string, unknown>[] {
    if (!this.opts.enabled || parts.length === 0) return parts.map((p) => ({ ...p }));

    // Place breakpoints on the largest parts (by text length), up to maxBreakpoints
    const ranked = parts
      .map((p, i) => ({ i, len: String(p.text ?? '').length }))
      .sort((a, b) => b.len - a.len)
      .slice(0, this.opts.maxBreakpoints)
      .map((r) => r.i);

    const breakpointSet = new Set(ranked);
    return parts.map((p, i) =>
      breakpointSet.has(i) ? { ...p, cache_control: { type: 'ephemeral' } } : { ...p }
    );
  }

  detectCacheHit(usage: TokenUsage): boolean {
    return usage.cache_read_input_tokens > 0;
  }

  computeSavings(usage: TokenUsage): number {
    const cachedTokens = usage.cache_read_input_tokens;
    // saving per token = full price - cache read price (CACHE_READ_RATIO)
    return cachedTokens * (1 - CACHE_READ_RATIO);
  }

  recordUsage(usage: TokenUsage): void {
    if (this.detectCacheHit(usage)) {
      this.hits++;
    } else {
      this.misses++;
    }
  }

  stats(): { hits: number; misses: number; hitRate: number } {
    const total = this.hits + this.misses;
    return {
      hits: this.hits,
      misses: this.misses,
      hitRate: total === 0 ? 0 : this.hits / total,
    };
  }
}
