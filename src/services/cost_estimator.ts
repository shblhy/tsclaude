const PRICING = {
  'claude-3-haiku-20240307': { input: 0.25 / 1_000_000, output: 1.25 / 1_000_000 },
  'claude-3-5-sonnet-20241022': { input: 3.0 / 1_000_000, output: 15.0 / 1_000_000 },
  'claude-3-opus-20240229': { input: 15.0 / 1_000_000, output: 75.0 / 1_000_000 },
};

export class CostEstimator {
  private totalCost = 0;

  estimate(model: string, inputTokens: number, outputTokens: number): number {
    const pricing = PRICING[model as keyof typeof PRICING];
    if (!pricing) return 0;

    return inputTokens * pricing.input + outputTokens * pricing.output;
  }

  estimateFromPrompt(model: string, prompt: string, estimatedOutputTokens = 500): number {
    const inputTokens = Math.ceil(prompt.length / 4);
    return this.estimate(model, inputTokens, estimatedOutputTokens);
  }

  addUsage(model: string, inputTokens: number, outputTokens: number): void {
    this.totalCost += this.estimate(model, inputTokens, outputTokens);
  }

  getTotalCost(): number {
    return this.totalCost;
  }

  formatCost(cost: number): string {
    return `$${cost.toFixed(2)}`;
  }

  reset(): void {
    this.totalCost = 0;
  }
}
