/**
 * ToolUsageQuotaTracker - 工具使用配额跟踪器
 *
 * 对应 Claude Code 的工具调用频率控制机制：
 * - 按工具名设置最大调用次数配额
 * - 超出配额时拒绝调用并记录
 * - 支持重置配额（新会话开始时）
 * - 提供使用统计报告
 */

export interface ToolUsageQuotaTrackerOptions {
  /** 各工具的独立配额 */
  quotas?: Record<string, number>;
  /** 未单独配置工具的默认配额（默认 Infinity） */
  defaultQuota?: number;
}

export class ToolUsageQuotaTracker {
  private readonly quotas: Map<string, number>;
  private readonly defaultQuota: number;
  private readonly counts: Map<string, number> = new Map();

  constructor(options: ToolUsageQuotaTrackerOptions = {}) {
    this.defaultQuota = options.defaultQuota ?? Infinity;
    this.quotas = new Map(Object.entries(options.quotas ?? {}));
  }

  /** 记录一次工具调用 */
  record(toolName: string): void {
    this.counts.set(toolName, (this.counts.get(toolName) ?? 0) + 1);
  }

  /** 获取工具调用次数 */
  getCount(toolName: string): number {
    return this.counts.get(toolName) ?? 0;
  }

  /** 检查工具是否还有可用配额 */
  canUse(toolName: string): boolean {
    const quota = this.quotas.get(toolName) ?? this.defaultQuota;
    return (this.counts.get(toolName) ?? 0) < quota;
  }

  /** 重置所有工具的调用计数 */
  reset(): void {
    this.counts.clear();
  }

  /** 重置指定工具的调用计数 */
  resetTool(toolName: string): void {
    this.counts.delete(toolName);
  }

  /** 获取所有工具的调用统计（只读副本） */
  getStats(): Map<string, number> {
    return new Map(this.counts);
  }

  /** 获取总调用次数 */
  get totalCalls(): number {
    let sum = 0;
    for (const count of this.counts.values()) sum += count;
    return sum;
  }

  /** 获取调用次数最多的工具名，无调用时返回 null */
  get mostUsedTool(): string | null {
    let maxName: string | null = null;
    let maxCount = 0;
    for (const [name, count] of this.counts) {
      if (count > maxCount) {
        maxCount = count;
        maxName = name;
      }
    }
    return maxName;
  }

  /** 获取已超出配额的工具列表 */
  getExceededTools(): string[] {
    const exceeded: string[] = [];
    for (const [name, count] of this.counts) {
      const quota = this.quotas.get(name) ?? this.defaultQuota;
      if (count >= quota) exceeded.push(name);
    }
    return exceeded;
  }
}
