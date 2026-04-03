/**
 * PromptCacheHitAnalyzer
 *
 * 对应 Claude Code 的 promptCacheBreakDetection.ts。
 * 分析每次 API 响应中的 cache_creation/cache_read 令牌数，
 * 计算缓存命中率、节省成本，并检测缓存意外断裂。
 */

export interface CacheUsageEntry {
  inputTokens: number;
  cacheReadTokens: number;
  cacheCreationTokens: number;
}

export interface CostParams {
  inputPricePerMillion: number;
  cacheReadPricePerMillion: number;
}

export class PromptCacheHitAnalyzer {
  private readonly entries: CacheUsageEntry[] = [];

  /** 记录一次 API 调用的缓存使用情况 */
  record(entry: CacheUsageEntry): void {
    this.entries.push({ ...entry });
  }

  /** 总请求次数 */
  totalRequests(): number {
    return this.entries.length;
  }

  /** 累计输入 token */
  totalInputTokens(): number {
    return this.entries.reduce((s, e) => s + e.inputTokens, 0);
  }

  /** 累计缓存命中 token */
  totalCacheReadTokens(): number {
    return this.entries.reduce((s, e) => s + e.cacheReadTokens, 0);
  }

  /**
   * 缓存命中率（0~1）
   * = 各请求命中率的平均值
   */
  hitRate(): number {
    if (this.entries.length === 0) return 0;
    const total = this.entries.reduce((sum, e) => {
      const rate = e.inputTokens > 0 ? e.cacheReadTokens / e.inputTokens : 0;
      return sum + rate;
    }, 0);
    return total / this.entries.length;
  }

  /**
   * 估算因 Prompt Cache 节省的费用（USD）
   * = (inputPrice - cacheReadPrice) * totalCacheReadTokens / 1_000_000
   */
  estimateSavedCost(params: CostParams): number {
    const read = this.totalCacheReadTokens();
    if (read === 0) return 0;
    const discount = params.inputPricePerMillion - params.cacheReadPricePerMillion;
    return (discount * read) / 1_000_000;
  }

  /**
   * 检测缓存是否意外断裂：
   * 即之前有命中，但最新一次请求命中为 0
   */
  cacheBreakDetected(): boolean {
    if (this.entries.length < 2) return false;
    const prev = this.entries.slice(0, -1).some((e) => e.cacheReadTokens > 0);
    const last = this.entries[this.entries.length - 1];
    return prev && last.cacheReadTokens === 0;
  }

  /** 清除所有记录 */
  reset(): void {
    this.entries.length = 0;
  }
}
