export class ExtendedThinkingBudgetTracker {
  private usedTokens = 0;

  constructor(private budget: number = 0) {}

  isEnabled(): boolean {
    return this.budget > 0;
  }

  getBudget(): number {
    return this.budget;
  }

  recordThinkingTokens(tokens: number): void {
    this.usedTokens += tokens;
  }

  getUsedTokens(): number {
    return this.usedTokens;
  }

  getRemainingBudget(): number {
    return Math.max(0, this.budget - this.usedTokens);
  }

  isExhausted(): boolean {
    return this.usedTokens >= this.budget;
  }

  getUsagePercent(): number {
    if (this.budget === 0) return 0;
    return Math.min(100, (this.usedTokens / this.budget) * 100);
  }

  reset(): void {
    this.usedTokens = 0;
  }
}
