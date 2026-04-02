/**
 * 第3层：业务逻辑层 - 工具调用统计
 *
 * 跟踪每次工具调用的名称、耗时、成功/失败状态。
 * 提供按工具汇总、格式化输出，支持 /stats 命令展示。
 *
 * 设计要点：
 * - 纯内存，无外部依赖
 * - records() 返回副本（不可变）
 * - startCall/endCall 支持异步计时
 */

/** 单次工具调用记录 */
export interface ToolCallRecord {
  toolName: string;
  durationMs: number;
  isError: boolean;
  timestamp: number;
}

/** 按工具汇总的统计 */
export interface ToolSummary {
  toolName: string;
  callCount: number;
  errorCount: number;
  totalDurationMs: number;
  avgDurationMs: number;
}

/** 进行中的调用（startCall 后、endCall 前） */
interface PendingCall {
  toolName: string;
  startTime: number;
}

export class ToolCallStats {
  private _records: ToolCallRecord[] = [];
  private _pending = new Map<string, PendingCall>();
  private _nextId = 1;

  /** 直接记录一条完成的工具调用 */
  record(entry: { toolName: string; durationMs: number; isError: boolean }): void {
    this._records.push({
      toolName: entry.toolName,
      durationMs: entry.durationMs,
      isError: entry.isError,
      timestamp: Date.now(),
    });
  }

  /** 开始计时，返回 callId，供 endCall 配对使用 */
  startCall(toolName: string): string {
    const id = `tc_${this._nextId++}`;
    this._pending.set(id, { toolName, startTime: Date.now() });
    return id;
  }

  /** 结束计时并记录。未知 id 静默忽略。 */
  endCall(id: string, isError: boolean): void {
    const pending = this._pending.get(id);
    if (!pending) return;
    this._pending.delete(id);
    this._records.push({
      toolName: pending.toolName,
      durationMs: Date.now() - pending.startTime,
      isError,
      timestamp: Date.now(),
    });
  }

  /** 总调用次数 */
  totalCalls(): number {
    return this._records.length;
  }

  /** 总错误次数 */
  totalErrors(): number {
    return this._records.filter(r => r.isError).length;
  }

  /** 总耗时（毫秒） */
  totalDurationMs(): number {
    return this._records.reduce((sum, r) => sum + r.durationMs, 0);
  }

  /** 获取所有记录的副本 */
  records(): ToolCallRecord[] {
    return this._records.map(r => ({ ...r }));
  }

  /** 按工具汇总，按调用次数降序排列 */
  summaryByTool(): ToolSummary[] {
    const map = new Map<string, { count: number; errors: number; totalMs: number }>();
    for (const r of this._records) {
      const entry = map.get(r.toolName) ?? { count: 0, errors: 0, totalMs: 0 };
      entry.count++;
      if (r.isError) entry.errors++;
      entry.totalMs += r.durationMs;
      map.set(r.toolName, entry);
    }
    const result: ToolSummary[] = [];
    for (const [toolName, entry] of map) {
      result.push({
        toolName,
        callCount: entry.count,
        errorCount: entry.errors,
        totalDurationMs: entry.totalMs,
        avgDurationMs: entry.totalMs / entry.count,
      });
    }
    result.sort((a, b) => b.callCount - a.callCount);
    return result;
  }

  /** 清空所有统计数据 */
  reset(): void {
    this._records = [];
    this._pending.clear();
    this._nextId = 1;
  }

  /** 格式化汇总输出（用于 /stats 命令显示） */
  formatSummary(): string {
    if (this._records.length === 0) {
      return '暂无工具调用记录（0 次调用）';
    }

    const summary = this.summaryByTool();
    const lines: string[] = [];

    lines.push(`工具调用统计（共 ${this.totalCalls()} 次，${this.totalErrors()} 次错误，总耗时 ${formatDuration(this.totalDurationMs())}）`);
    lines.push('');
    lines.push(padRight('工具', 20) + padRight('次数', 8) + padRight('错误', 8) + padRight('平均耗时', 12) + '总耗时');
    lines.push('─'.repeat(60));

    for (const s of summary) {
      lines.push(
        padRight(s.toolName, 20) +
        padRight(String(s.callCount), 8) +
        padRight(String(s.errorCount), 8) +
        padRight(formatDuration(s.avgDurationMs), 12) +
        formatDuration(s.totalDurationMs),
      );
    }

    return lines.join('\n');
  }
}

/** 格式化毫秒为人类可读字符串 */
function formatDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  const min = Math.floor(ms / 60000);
  const sec = ((ms % 60000) / 1000).toFixed(0);
  return `${min}m${sec}s`;
}

/** 右填充到指定宽度 */
function padRight(str: string, width: number): string {
  if (str.length >= width) return str;
  return str + ' '.repeat(width - str.length);
}
