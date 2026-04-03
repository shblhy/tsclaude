/**
 * StreamingCostDisplay - 实时流式成本显示组件
 *
 * 计算并格式化 Claude API 调用的 token 成本，支持缓存节省显示
 * 对应 Claude Code 中 REPL 状态栏的成本显示逻辑
 */

export interface PricingOptions {
  inputCostPer1M: number;
  outputCostPer1M: number;
  cacheReadCostPer1M: number;
  cacheWriteCostPer1M: number;
}

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
}

export interface TurnCost {
  inputCost: number;
  outputCost: number;
  cacheReadCost: number;
  cacheWriteCost: number;
  total: number;
}

export interface SessionStats {
  totalCost: number;
  turnCount: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  totalCacheReadTokens: number;
}

export class StreamingCostDisplay {
  private readonly pricing: PricingOptions;
  private session: SessionStats = this.zeroStats();

  constructor(pricing: PricingOptions) {
    this.pricing = { ...pricing };
  }

  calculateTurnCost(usage: TokenUsage): TurnCost {
    const { inputCostPer1M, outputCostPer1M, cacheReadCostPer1M, cacheWriteCostPer1M } = this.pricing;
    const inputCost = (usage.inputTokens / 1_000_000) * inputCostPer1M;
    const outputCost = (usage.outputTokens / 1_000_000) * outputCostPer1M;
    const cacheReadCost = (usage.cacheReadTokens / 1_000_000) * cacheReadCostPer1M;
    const cacheWriteCost = (usage.cacheWriteTokens / 1_000_000) * cacheWriteCostPer1M;
    return {
      inputCost,
      outputCost,
      cacheReadCost,
      cacheWriteCost,
      total: inputCost + outputCost + cacheReadCost + cacheWriteCost,
    };
  }

  formatCost(usd: number): string {
    if (usd === 0) return '$0.00';
    if (usd < 0.01) return `$${(usd * 100).toFixed(3)}¢`;
    return `$${usd.toFixed(4)}`;
  }

  formatTokenStats(usage: TokenUsage): string {
    const parts = [
      `in:${usage.inputTokens}`,
      `out:${usage.outputTokens}`,
    ];
    if (usage.cacheReadTokens > 0) parts.push(`cache:${usage.cacheReadTokens}`);
    return parts.join(' ');
  }

  addTurn(usage: TokenUsage): void {
    const cost = this.calculateTurnCost(usage);
    this.session.totalCost += cost.total;
    this.session.turnCount += 1;
    this.session.totalInputTokens += usage.inputTokens;
    this.session.totalOutputTokens += usage.outputTokens;
    this.session.totalCacheReadTokens += usage.cacheReadTokens;
  }

  getSessionStats(): SessionStats {
    return { ...this.session };
  }

  reset(): void {
    this.session = this.zeroStats();
  }

  private zeroStats(): SessionStats {
    return {
      totalCost: 0,
      turnCount: 0,
      totalInputTokens: 0,
      totalOutputTokens: 0,
      totalCacheReadTokens: 0,
    };
  }
}
