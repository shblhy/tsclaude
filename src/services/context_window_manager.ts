export class ContextWindowManager {
  private currentTokens = 0;
  private readonly threshold: number;

  constructor(
    private readonly maxTokens: number,
    thresholdRatio = 0.8
  ) {
    this.threshold = maxTokens * thresholdRatio;
  }

  addTokens(count: number): void {
    this.currentTokens += count;
  }

  getCurrentUsage(): number {
    return this.currentTokens;
  }

  shouldCompact(): boolean {
    return this.currentTokens >= this.threshold;
  }

  reset(newUsage: number): void {
    this.currentTokens = newUsage;
  }
}
