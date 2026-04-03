/**
 * StreamingCostEstimator - 流式响应实时成本估算
 *
 * 对应 Claude Code 的使用量追踪和成本显示功能
 * 在流式响应过程中实时估算 API 调用费用
 *
 * 特性：
 * - 按 Claude 定价计算（输入/输出分别定价）
 * - 支持缓存命中 token 折扣
 * - 累计多轮对话成本
 * - 格式化美元显示
 */

/** 模型定价（美元/百万 token） */
export interface ModelPricing {
  /** 输入 token 价格（$/M tokens） */
  inputPerMToken: number;
  /** 输出 token 价格（$/M tokens） */
  outputPerMToken: number;
  /** 缓存命中读取价格（$/M tokens），未设置时等于 inputPerMToken */
  cacheReadPerMToken?: number;
  /** 缓存写入价格（$/M tokens），未设置时等于 inputPerMToken */
  cacheWritePerMToken?: number;
}

/** Claude Sonnet 3.5 默认定价（美元/百万 token） */
export const DEFAULT_PRICING: ModelPricing = {
  inputPerMToken: 3.0,
  outputPerMToken: 15.0,
  cacheReadPerMToken: 0.3,
  cacheWritePerMToken: 3.75,
};

/** Token 使用量 */
export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens?: number;
  cacheWriteTokens?: number;
}

export class StreamingCostEstimator {
  private readonly pricing: ModelPricing;
  private totalInput = 0;
  private totalOutput = 0;
  private totalCacheRead = 0;
  private totalCacheWrite = 0;

  constructor(pricing: ModelPricing = DEFAULT_PRICING) {
    this.pricing = pricing;
  }

  /**
   * 估算单次调用成本（美元）
   *
   * @param inputTokens  输入 token 数
   * @param outputTokens 输出 token 数
   * @param cacheReadTokens 缓存命中 token 数（可选）
   * @param cacheWriteTokens 缓存写入 token 数（可选）
   */
  estimateCost(
    inputTokens: number,
    outputTokens: number,
    cacheReadTokens = 0,
    cacheWriteTokens = 0,
  ): number {
    const M = 1_000_000;
    const inputCost = (inputTokens / M) * this.pricing.inputPerMToken;
    const outputCost = (outputTokens / M) * this.pricing.outputPerMToken;
    const cacheReadPrice = this.pricing.cacheReadPerMToken ?? this.pricing.inputPerMToken;
    const cacheWritePrice = this.pricing.cacheWritePerMToken ?? this.pricing.inputPerMToken;
    const cacheReadCost = (cacheReadTokens / M) * cacheReadPrice;
    const cacheWriteCost = (cacheWriteTokens / M) * cacheWritePrice;
    return inputCost + outputCost + cacheReadCost + cacheWriteCost;
  }

  /**
   * 累积一次使用量
   */
  addUsage(
    inputTokens: number,
    outputTokens: number,
    cacheReadTokens = 0,
    cacheWriteTokens = 0,
  ): void {
    this.totalInput += inputTokens;
    this.totalOutput += outputTokens;
    this.totalCacheRead += cacheReadTokens;
    this.totalCacheWrite += cacheWriteTokens;
  }

  /**
   * 获取累计总成本（美元）
   */
  getTotalCost(): number {
    return this.estimateCost(
      this.totalInput,
      this.totalOutput,
      this.totalCacheRead,
      this.totalCacheWrite,
    );
  }

  /**
   * 获取累计 token 数
   */
  getTotalTokens(): TokenUsage {
    return {
      inputTokens: this.totalInput,
      outputTokens: this.totalOutput,
      cacheReadTokens: this.totalCacheRead,
      cacheWriteTokens: this.totalCacheWrite,
    };
  }

  /**
   * 重置累计统计
   */
  reset(): void {
    this.totalInput = 0;
    this.totalOutput = 0;
    this.totalCacheRead = 0;
    this.totalCacheWrite = 0;
  }

  /**
   * 格式化成本为美元字符串
   * 小于 $0.01 时显示 '<$0.01'
   */
  formatCost(usd: number): string {
    if (usd === 0) return '$0.00';
    if (usd < 0.01) return '<$0.01';
    return `$${usd.toFixed(2)}`;
  }
}
