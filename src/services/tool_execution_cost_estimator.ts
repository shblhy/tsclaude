interface ModelPricing {
  inputPerMillion: number;
  outputPerMillion: number;
}

const MODEL_PRICING: Record<string, ModelPricing> = {
  "claude-3-5-sonnet": { inputPerMillion: 3.0, outputPerMillion: 15.0 },
  "claude-3-opus": { inputPerMillion: 15.0, outputPerMillion: 75.0 },
  "claude-3-haiku": { inputPerMillion: 0.25, outputPerMillion: 1.25 },
  default: { inputPerMillion: 3.0, outputPerMillion: 15.0 },
};

export interface ToolCostEstimate {
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
}

export interface CostAccumulator {
  add(cost: number): void;
  total(): number;
  count(): number;
  reset(): void;
}

export class ToolExecutionCostEstimator {
  estimateInputTokens(toolName: string, input: Record<string, unknown>): number {
    const text = toolName + JSON.stringify(input);
    return Math.max(1, Math.ceil(text.length / 4));
  }

  estimateCostUsd(inputTokens: number, outputTokens: number, model: string): number {
    const pricing = MODEL_PRICING[model] ?? MODEL_PRICING.default;
    return (inputTokens / 1_000_000) * pricing.inputPerMillion
      + (outputTokens / 1_000_000) * pricing.outputPerMillion;
  }

  estimateToolCost(
    toolName: string,
    input: Record<string, unknown>,
    estimatedOutputTokens: number,
    model: string
  ): ToolCostEstimate {
    const inputTokens = this.estimateInputTokens(toolName, input);
    const costUsd = this.estimateCostUsd(inputTokens, estimatedOutputTokens, model);
    return { inputTokens, outputTokens: estimatedOutputTokens, costUsd };
  }

  formatCost(costUsd: number): string {
    return `$${costUsd.toFixed(6)}`;
  }

  createAccumulator(): CostAccumulator {
    let total = 0;
    let count = 0;
    return {
      add(cost: number) { total += cost; count++; },
      total() { return total; },
      count() { return count; },
      reset() { total = 0; count = 0; },
    };
  }
}
