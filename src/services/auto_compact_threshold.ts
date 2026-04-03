/**
 * AutoCompactThreshold - 自动压缩阈值计算器
 *
 * 计算何时触发上下文压缩，避免超出模型上下文窗口
 * 对应 Claude Code 的 autoCompact 策略中的阈值判断逻辑
 */

export interface AutoCompactThresholdOptions {
  /** 触发压缩的使用率阈值（0-1），默认 0.8 */
  thresholdPercent?: number;
}

export class AutoCompactThreshold {
  private readonly thresholdPercent: number;

  constructor(options: AutoCompactThresholdOptions = {}) {
    this.thresholdPercent = options.thresholdPercent ?? 0.8;
  }

  /** 判断是否应该触发压缩 */
  shouldCompact(usedTokens: number, contextWindow: number): boolean {
    if (contextWindow === 0) return false;
    return usedTokens >= contextWindow * this.thresholdPercent;
  }

  /** 计算剩余可用 token 数 */
  remainingTokens(usedTokens: number, contextWindow: number): number {
    return Math.max(0, contextWindow - usedTokens);
  }

  /** 计算当前使用率 (0-1) */
  usagePercent(usedTokens: number, contextWindow: number): number {
    if (contextWindow === 0) return 0;
    return usedTokens / contextWindow;
  }

  /** 计算距离触发压缩还剩多少 token */
  tokensUntilCompaction(usedTokens: number, contextWindow: number): number {
    const triggerAt = Math.floor(contextWindow * this.thresholdPercent);
    return Math.max(0, triggerAt - usedTokens);
  }
}
