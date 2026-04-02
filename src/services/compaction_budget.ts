/**
 * 压缩预算管理器
 *
 * 根据 token 使用率决定何时触发上下文压缩（Compaction）。
 * 功能：
 * - 追踪当前 token 使用量（update/reset）
 * - 阈值触发（默认 80%）
 * - 强制压缩模式（forceCompact）
 * - 压缩后记录（recordCompaction）
 * - 预估剩余对话轮数（基于滑动平均增量）
 * - getSnapshot() 返回完整状态快照
 */

/** 压缩决策 */
export interface CompactionDecision {
  /** 是否应该触发压缩 */
  shouldCompact: boolean;
  /** 触发原因描述（仅在 shouldCompact=true 时有值） */
  reason?: string;
}

/** 预算快照 */
export interface BudgetSnapshot {
  /** 当前已使用 token 数 */
  usedTokens: number;
  /** 上下文窗口最大 token 数 */
  maxTokens: number;
  /** 使用率（0~1） */
  usageRatio: number;
  /** 最后一次压缩时间戳（ms），undefined 表示从未压缩 */
  lastCompactedAt?: number;
  /** 预估剩余对话轮数（基于平均增量估算） */
  estimatedTurnsLeft?: number;
}

/** 管理器选项 */
export interface CompactionBudgetOptions {
  /** 上下文窗口最大 token 数 */
  maxTokens: number;
  /** 触发压缩的使用率阈值（0~1），默认 0.8 */
  threshold?: number;
}

/**
 * 压缩预算管理器
 */
export class CompactionBudgetManager {
  private readonly maxTokens: number;
  private readonly threshold: number;

  private usedTokens: number = 0;
  private lastCompactedAt: number | undefined = undefined;
  private forceFlag: boolean = false;

  /** 记录每轮更新后的 usedTokens，用于计算增量均值 */
  private updateHistory: number[] = [];
  private readonly historyWindowSize = 10;

  constructor(options: CompactionBudgetOptions) {
    this.maxTokens = options.maxTokens;
    this.threshold = options.threshold ?? 0.8;
  }

  /**
   * 更新当前 token 使用量（覆盖模式）
   */
  update(usedTokens: number): void {
    const prev = this.usedTokens;
    this.usedTokens = usedTokens;

    // 记录增量（仅正增量）
    const delta = usedTokens - prev;
    if (delta > 0) {
      this.updateHistory.push(delta);
      if (this.updateHistory.length > this.historyWindowSize) {
        this.updateHistory.shift();
      }
    }
  }

  /**
   * 评估是否应触发压缩
   */
  evaluate(): CompactionDecision {
    if (this.forceFlag) {
      return { shouldCompact: true, reason: '强制压缩（force compaction）' };
    }

    const ratio = this.usedTokens / this.maxTokens;
    if (ratio >= this.threshold) {
      return {
        shouldCompact: true,
        reason: `token 使用率 ${(ratio * 100).toFixed(1)}% 超过阈值 ${(this.threshold * 100).toFixed(0)}%`,
      };
    }

    return { shouldCompact: false };
  }

  /**
   * 强制标记下次 evaluate() 触发压缩
   */
  forceCompact(): void {
    this.forceFlag = true;
  }

  /**
   * 记录一次压缩完成（重置使用量到压缩后的值）
   */
  recordCompaction(usedAfterCompaction: number): void {
    this.usedTokens = usedAfterCompaction;
    this.lastCompactedAt = Date.now();
    this.forceFlag = false;
    this.updateHistory = []; // 压缩后重置增量历史
  }

  /**
   * 完全重置（新会话）
   */
  reset(): void {
    this.usedTokens = 0;
    this.lastCompactedAt = undefined;
    this.forceFlag = false;
    this.updateHistory = [];
  }

  /**
   * 获取当前状态快照
   */
  getSnapshot(): BudgetSnapshot {
    const usageRatio = this.maxTokens > 0 ? this.usedTokens / this.maxTokens : 0;
    const remaining = this.maxTokens - this.usedTokens;

    let estimatedTurnsLeft: number | undefined;
    if (this.updateHistory.length > 0) {
      const avgDelta =
        this.updateHistory.reduce((a, b) => a + b, 0) / this.updateHistory.length;
      if (avgDelta > 0) {
        estimatedTurnsLeft = Math.floor(remaining / avgDelta);
      }
    }

    return {
      usedTokens: this.usedTokens,
      maxTokens: this.maxTokens,
      usageRatio,
      lastCompactedAt: this.lastCompactedAt,
      estimatedTurnsLeft,
    };
  }
}
