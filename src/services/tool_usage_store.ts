/**
 * 工具使用统计持久化存储
 *
 * 在 ToolCallStats 的基础上增加持久化能力：
 * 1. 将工具使用统计写入磁盘（JSON 格式）
 * 2. 跨会话累计统计（新会话启动时从磁盘恢复）
 * 3. 提供 getTopTools、getStats 等查询方法
 * 4. formatReport 生成可读报告
 */
import * as fs from 'node:fs';
import * as path from 'node:path';

/** 单次工具调用记录 */
export interface ToolUsageEntry {
  toolName: string;
  durationMs: number;
  isError: boolean;
}

/** 工具聚合统计 */
export interface ToolAggregateStats {
  /** 工具名称 */
  toolName: string;
  /** 总调用次数 */
  callCount: number;
  /** 成功次数 */
  successCount: number;
  /** 错误次数 */
  errorCount: number;
  /** 总耗时（毫秒） */
  totalDurationMs: number;
  /** 平均耗时（毫秒） */
  avgDurationMs: number;
  /** 最后使用时间戳 */
  lastUsedAt: number;
}

/** 磁盘持久化格式 */
type StoredData = Record<string, ToolAggregateStats>;

/**
 * 工具使用统计持久化存储
 *
 * 用法：
 * ```ts
 * const store = new ToolUsageStore('~/.tsclaude/stats');
 * store.record({ toolName: 'Bash', durationMs: 100, isError: false });
 * store.flush(); // 持久化到磁盘
 * console.log(store.formatReport());
 * ```
 */
export class ToolUsageStore {
  private stats = new Map<string, ToolAggregateStats>();
  private readonly storePath: string;
  private isDirty = false;

  constructor(storeDir: string) {
    this.storePath = path.join(storeDir, 'tool_usage.json');
    this._loadFromDisk();
  }

  /**
   * 记录一次工具调用
   */
  record(entry: ToolUsageEntry): void {
    const { toolName, durationMs, isError } = entry;
    const existing = this.stats.get(toolName);

    if (existing) {
      existing.callCount++;
      if (isError) {
        existing.errorCount++;
      } else {
        existing.successCount++;
      }
      existing.totalDurationMs += durationMs;
      existing.avgDurationMs = Math.round(existing.totalDurationMs / existing.callCount);
      existing.lastUsedAt = Date.now();
    } else {
      this.stats.set(toolName, {
        toolName,
        callCount: 1,
        successCount: isError ? 0 : 1,
        errorCount: isError ? 1 : 0,
        totalDurationMs: durationMs,
        avgDurationMs: durationMs,
        lastUsedAt: Date.now(),
      });
    }

    this.isDirty = true;
  }

  /**
   * 获取所有工具的聚合统计（按调用次数降序）
   */
  getAll(): ToolAggregateStats[] {
    return Array.from(this.stats.values())
      .sort((a, b) => b.callCount - a.callCount);
  }

  /**
   * 获取指定工具的统计，不存在则返回 null
   */
  getStats(toolName: string): ToolAggregateStats | null {
    return this.stats.get(toolName) ?? null;
  }

  /**
   * 获取最常用的前 N 个工具
   */
  getTopTools(n: number): ToolAggregateStats[] {
    return this.getAll().slice(0, n);
  }

  /**
   * 将当前统计持久化到磁盘
   */
  flush(): void {
    if (!this.isDirty) return;
    try {
      const dir = path.dirname(this.storePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const data: StoredData = {};
      for (const [name, stats] of this.stats.entries()) {
        data[name] = stats;
      }
      fs.writeFileSync(this.storePath, JSON.stringify(data, null, 2), 'utf-8');
      this.isDirty = false;
    } catch { /* 忽略写入错误 */ }
  }

  /**
   * 从磁盘加载历史统计
   */
  private _loadFromDisk(): void {
    try {
      if (!fs.existsSync(this.storePath)) return;
      const content = fs.readFileSync(this.storePath, 'utf-8');
      const data = JSON.parse(content) as StoredData;
      for (const [name, stats] of Object.entries(data)) {
        this.stats.set(name, stats);
      }
    } catch { /* 忽略读取错误 */ }
  }

  /**
   * 重置内存中的统计（不删除磁盘数据）
   */
  reset(): void {
    this.stats.clear();
    this.isDirty = false;
  }

  /**
   * 生成格式化报告
   */
  formatReport(): string {
    const all = this.getAll();
    if (all.length === 0) return '（无工具使用统计）';

    const lines = ['工具使用统计'];
    lines.push('');

    for (const s of all) {
      const errorPct = s.callCount > 0
        ? ((s.errorCount / s.callCount) * 100).toFixed(0)
        : '0';
      const avgStr = s.avgDurationMs < 1000
        ? `${s.avgDurationMs}ms`
        : `${(s.avgDurationMs / 1000).toFixed(1)}s`;
      lines.push(
        `  ${s.toolName.padEnd(16)} ${String(s.callCount).padStart(4)} 次  ` +
        `平均 ${avgStr.padStart(7)}  错误率 ${errorPct}%`,
      );
    }

    const totalCalls = all.reduce((s, t) => s + t.callCount, 0);
    lines.push('');
    lines.push(`  共 ${all.length} 个工具，合计 ${totalCalls} 次调用`);

    return lines.join('\n');
  }

  /** 当前跟踪的工具数量 */
  get toolCount(): number {
    return this.stats.size;
  }
}
