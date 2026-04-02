/**
 * Token 消耗速率分析器
 *
 * 对应 Claude Code 的上下文窗口管理中的速率感知机制
 *
 * 功能：
 * 1. 记录每轮 API 调用的 token 消耗（输入+输出）
 * 2. 计算平均每轮消耗速率
 * 3. 根据速率预测剩余可用轮数
 * 4. 在使用率超过阈值时给出压缩警告
 * 5. 格式化输出速率报告
 */

/** 单轮记录 */
interface TurnRecord {
  inputTokens: number;
  outputTokens: number;
  total: number;
}

/** 速率报告 */
export interface VelocityReport {
  /** 已记录的轮次数 */
  turnCount: number;
  /** 总已用 token 数 */
  totalTokensUsed: number;
  /** 平均每轮 token 消耗 */
  avgTokensPerTurn: number;
  /** 使用率百分比（0-100） */
  usagePercent: number;
  /** 预测剩余可用轮数（基于平均速率） */
  estimatedTurnsLeft: number;
  /** 是否应该给出压缩警告（使用率 >= 70%） */
  shouldWarnCompaction: boolean;
  /** 上下文窗口总大小 */
  windowSize: number;
}

/** 给出压缩警告的使用率阈值（70%） */
const COMPACTION_WARN_THRESHOLD = 0.7;

/**
 * Token 消耗速率分析器
 *
 * 用法：
 * ```ts
 * const tracker = new TokenVelocityTracker(200000); // 200k 上下文窗口
 * tracker.recordTurn(inputTokens, outputTokens);
 * const report = tracker.getReport();
 * console.log(tracker.formatReport());
 * ```
 */
export class TokenVelocityTracker {
  private turns: TurnRecord[] = [];
  private readonly windowSize: number;

  constructor(windowSize: number) {
    this.windowSize = windowSize;
  }

  /**
   * 记录一轮 API 调用的 token 消耗
   * @param inputTokens 输入 token 数（含 cache 相关）
   * @param outputTokens 输出 token 数
   */
  recordTurn(inputTokens: number, outputTokens: number): void {
    this.turns.push({
      inputTokens,
      outputTokens,
      total: inputTokens + outputTokens,
    });
  }

  /**
   * 获取速率报告
   * @returns VelocityReport，若无记录则返回 null
   */
  getReport(): VelocityReport | null {
    if (this.turns.length === 0) return null;

    const totalTokensUsed = this.turns.reduce((s, t) => s + t.total, 0);
    const avgTokensPerTurn = Math.round(totalTokensUsed / this.turns.length);
    const usagePercent = Math.round((totalTokensUsed / this.windowSize) * 100 * 10) / 10;

    const tokensRemaining = Math.max(0, this.windowSize - totalTokensUsed);
    const estimatedTurnsLeft = avgTokensPerTurn > 0
      ? Math.max(0, Math.floor(tokensRemaining / avgTokensPerTurn))
      : 0;

    const shouldWarnCompaction = totalTokensUsed / this.windowSize >= COMPACTION_WARN_THRESHOLD;

    return {
      turnCount: this.turns.length,
      totalTokensUsed,
      avgTokensPerTurn,
      usagePercent,
      estimatedTurnsLeft,
      shouldWarnCompaction,
      windowSize: this.windowSize,
    };
  }

  /**
   * 格式化速率报告为可读文本
   */
  formatReport(): string {
    const r = this.getReport();
    if (!r) return '（无 token 消耗数据）';

    const fmt = (n: number) => n.toLocaleString('zh-CN');
    const warnStr = r.shouldWarnCompaction ? ' ⚠ 建议 /compact' : '';
    const lines = [
      `Token 消耗速率报告`,
      `  总消耗: ${fmt(r.totalTokensUsed)} / ${fmt(r.windowSize)} tokens (${r.usagePercent}%)${warnStr}`,
      `  轮次数: ${r.turnCount}`,
      `  平均/轮: ${fmt(r.avgTokensPerTurn)} tokens`,
      `  剩余预测: 约 ${r.estimatedTurnsLeft} 轮`,
    ];
    return lines.join('\n');
  }

  /**
   * 重置所有记录
   */
  reset(): void {
    this.turns = [];
  }

  /** 当前记录的轮次数 */
  get turnCount(): number {
    return this.turns.length;
  }
}
