export interface ModelPricing {
  inputPerMillion: number;
  outputPerMillion: number;
  cacheReadPerMillion?: number;
  cacheWritePerMillion?: number;
}

const DEFAULT_PRICING: Record<string, ModelPricing> = {
  "claude-3-5-sonnet-20241022": {
    inputPerMillion: 3.0,
    outputPerMillion: 15.0,
    cacheReadPerMillion: 0.3,
    cacheWritePerMillion: 3.75,
  },
  "claude-3-5-haiku-20241022": {
    inputPerMillion: 0.8,
    outputPerMillion: 4.0,
    cacheReadPerMillion: 0.08,
    cacheWritePerMillion: 1.0,
  },
  "claude-3-opus-20240229": {
    inputPerMillion: 15.0,
    outputPerMillion: 75.0,
    cacheReadPerMillion: 1.5,
    cacheWritePerMillion: 18.75,
  },
  "claude-3-sonnet-20240229": {
    inputPerMillion: 3.0,
    outputPerMillion: 15.0,
    cacheReadPerMillion: 0.3,
    cacheWritePerMillion: 3.75,
  },
  "claude-3-haiku-20240307": {
    inputPerMillion: 0.25,
    outputPerMillion: 1.25,
    cacheReadPerMillion: 0.03,
    cacheWritePerMillion: 0.3,
  },
};

export class ModelPricingCalculator {
  private _pricing: Map<string, ModelPricing>;

  constructor() {
    this._pricing = new Map(Object.entries(DEFAULT_PRICING));
  }

  registerModel(name: string, pricing: ModelPricing): void {
    this._pricing.set(name, pricing);
  }

  isKnownModel(name: string): boolean {
    return this._pricing.has(name);
  }

  knownModels(): string[] {
    return Array.from(this._pricing.keys());
  }

  calculateInputCost(model: string, tokens: number): number {
    const p = this._pricing.get(model);
    if (!p) return 0;
    return (tokens / 1_000_000) * p.inputPerMillion;
  }

  calculateOutputCost(model: string, tokens: number): number {
    const p = this._pricing.get(model);
    if (!p) return 0;
    return (tokens / 1_000_000) * p.outputPerMillion;
  }

  calculateCacheReadCost(model: string, tokens: number): number {
    const p = this._pricing.get(model);
    if (!p) return 0;
    const rate = p.cacheReadPerMillion ?? p.inputPerMillion * 0.1;
    return (tokens / 1_000_000) * rate;
  }

  calculateCacheWriteCost(model: string, tokens: number): number {
    const p = this._pricing.get(model);
    if (!p) return 0;
    const rate = p.cacheWritePerMillion ?? p.inputPerMillion * 1.25;
    return (tokens / 1_000_000) * rate;
  }

  calculateTotalCost(
    model: string,
    usage: { inputTokens: number; outputTokens: number; cacheReadTokens?: number; cacheWriteTokens?: number }
  ): number {
    return (
      this.calculateInputCost(model, usage.inputTokens) +
      this.calculateOutputCost(model, usage.outputTokens) +
      this.calculateCacheReadCost(model, usage.cacheReadTokens ?? 0) +
      this.calculateCacheWriteCost(model, usage.cacheWriteTokens ?? 0)
    );
  }

  formatCost(usd: number): string {
    return `$${usd}`;
  }
}
