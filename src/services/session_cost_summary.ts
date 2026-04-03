/**
 * 第3层：服务层 - 会话成本摘要
 *
 * 对应 Claude Code 的会话级 token 使用和成本追踪
 * 聚合每轮对话的 input/output/cache token 和 USD 成本
 */

export interface TurnUsage {
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
  costUsd: number;
}

export interface CostReport {
  totalCostUsd: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  totalCacheReadTokens: number;
  totalCacheWriteTokens: number;
  turnCount: number;
  averageTurnCost: number;
  totalTokens: number;
}

export class SessionCostSummary {
  private _totalCostUsd = 0;
  private _totalInputTokens = 0;
  private _totalOutputTokens = 0;
  private _totalCacheReadTokens = 0;
  private _totalCacheWriteTokens = 0;
  private _turnCount = 0;

  get totalCostUsd(): number { return this._totalCostUsd; }
  get totalInputTokens(): number { return this._totalInputTokens; }
  get totalOutputTokens(): number { return this._totalOutputTokens; }
  get totalCacheReadTokens(): number { return this._totalCacheReadTokens; }
  get totalCacheWriteTokens(): number { return this._totalCacheWriteTokens; }
  get turnCount(): number { return this._turnCount; }

  get totalTokens(): number {
    return this._totalInputTokens + this._totalOutputTokens + this._totalCacheReadTokens + this._totalCacheWriteTokens;
  }

  get averageTurnCost(): number {
    if (this._turnCount === 0) return 0;
    return this._totalCostUsd / this._turnCount;
  }

  recordTurn(usage: TurnUsage): void {
    this._totalInputTokens += usage.inputTokens;
    this._totalOutputTokens += usage.outputTokens;
    this._totalCacheReadTokens += usage.cacheReadTokens;
    this._totalCacheWriteTokens += usage.cacheWriteTokens;
    this._totalCostUsd += usage.costUsd;
    this._turnCount++;
  }

  formatCost(): string {
    return `$${this._totalCostUsd.toFixed(4)}`;
  }

  reset(): void {
    this._totalCostUsd = 0;
    this._totalInputTokens = 0;
    this._totalOutputTokens = 0;
    this._totalCacheReadTokens = 0;
    this._totalCacheWriteTokens = 0;
    this._turnCount = 0;
  }

  toReport(): CostReport {
    return {
      totalCostUsd: this._totalCostUsd,
      totalInputTokens: this._totalInputTokens,
      totalOutputTokens: this._totalOutputTokens,
      totalCacheReadTokens: this._totalCacheReadTokens,
      totalCacheWriteTokens: this._totalCacheWriteTokens,
      turnCount: this._turnCount,
      averageTurnCost: this.averageTurnCost,
      totalTokens: this.totalTokens,
    };
  }
}
