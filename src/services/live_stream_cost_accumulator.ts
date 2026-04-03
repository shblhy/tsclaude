/**
 * LiveStreamCostAccumulator
 *
 * 对应 Claude Code 流式响应的实时成本累计机制：
 * 在 SSE 流过程中逐 delta 累加 token 数并实时计算成本。
 *
 * 支持：
 * - 多模型定价（sonnet/haiku/opus）
 * - Prompt Cache 折扣（cache_read 约为 input 的 10%）
 * - 实时 snapshot 查询
 */

export interface UsageEvent {
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens?: number;
  cacheWriteTokens?: number;
}

export interface CostSnapshot {
  model: string;
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
  totalCostUsd: number;
}

interface ModelPricing {
  /** 每 1M input tokens 的价格（USD） */
  inputPerMillion: number;
  /** 每 1M output tokens 的价格（USD） */
  outputPerMillion: number;
  /** 每 1M cache read tokens 的价格（USD） */
  cacheReadPerMillion: number;
  /** 每 1M cache write tokens 的价格（USD） */
  cacheWritePerMillion: number;
}

const MODEL_PRICING: Record<string, ModelPricing> = {
  'claude-3-5-sonnet': {
    inputPerMillion: 3.0,
    outputPerMillion: 15.0,
    cacheReadPerMillion: 0.30,
    cacheWritePerMillion: 3.75,
  },
  'claude-3-5-haiku': {
    inputPerMillion: 0.80,
    outputPerMillion: 4.0,
    cacheReadPerMillion: 0.08,
    cacheWritePerMillion: 1.0,
  },
  'claude-3-haiku': {
    inputPerMillion: 0.25,
    outputPerMillion: 1.25,
    cacheReadPerMillion: 0.03,
    cacheWritePerMillion: 0.30,
  },
  'claude-3-opus': {
    inputPerMillion: 15.0,
    outputPerMillion: 75.0,
    cacheReadPerMillion: 1.50,
    cacheWritePerMillion: 18.75,
  },
};

/** 默认兜底定价（使用 sonnet 价格） */
const DEFAULT_PRICING = MODEL_PRICING['claude-3-5-sonnet'];

export interface AccumulatorOptions {
  model: string;
}

export class LiveStreamCostAccumulator {
  private readonly model: string;
  private readonly pricing: ModelPricing;

  private _inputTokens = 0;
  private _outputTokens = 0;
  private _cacheReadTokens = 0;
  private _cacheWriteTokens = 0;

  constructor(options: AccumulatorOptions) {
    this.model = options.model;
    this.pricing = MODEL_PRICING[options.model] ?? DEFAULT_PRICING;
  }

  /** 记录一次 usage delta（可在流式过程中多次调用） */
  recordUsage(event: UsageEvent): void {
    this._inputTokens += event.inputTokens;
    this._outputTokens += event.outputTokens;
    this._cacheReadTokens += event.cacheReadTokens ?? 0;
    this._cacheWriteTokens += event.cacheWriteTokens ?? 0;
  }

  inputTokens(): number { return this._inputTokens; }
  outputTokens(): number { return this._outputTokens; }
  cacheReadTokens(): number { return this._cacheReadTokens; }
  cacheWriteTokens(): number { return this._cacheWriteTokens; }

  /** 实时计算当前累计的 USD 总成本 */
  totalCostUsd(): number {
    const M = 1_000_000;
    return (
      (this._inputTokens / M) * this.pricing.inputPerMillion +
      (this._outputTokens / M) * this.pricing.outputPerMillion +
      (this._cacheReadTokens / M) * this.pricing.cacheReadPerMillion +
      (this._cacheWriteTokens / M) * this.pricing.cacheWritePerMillion
    );
  }

  /** 返回当前状态快照（适合 UI 展示） */
  snapshot(): CostSnapshot {
    return {
      model: this.model,
      inputTokens: this._inputTokens,
      outputTokens: this._outputTokens,
      cacheReadTokens: this._cacheReadTokens,
      cacheWriteTokens: this._cacheWriteTokens,
      totalCostUsd: this.totalCostUsd(),
    };
  }

  /** 重置所有累计数据 */
  reset(): void {
    this._inputTokens = 0;
    this._outputTokens = 0;
    this._cacheReadTokens = 0;
    this._cacheWriteTokens = 0;
  }
}
