/**
 * ToolExecutionTimelineRecorder - 工具执行时间线记录器
 *
 * 记录每次工具调用的开始/结束时间、成功/失败状态，
 * 用于性能分析和执行报告，对应 Claude Code tool_execution_timeline 的核心数据收集逻辑。
 */

export interface TimelineEntry {
  toolName: string;
  startMs: number;
  endMs: number;
  success: boolean;
  /** 可选：错误信息 */
  error?: string;
}

export class ToolExecutionTimelineRecorder {
  private entries: TimelineEntry[] = [];

  /** 记录一次工具执行 */
  record(entry: TimelineEntry): void {
    this.entries.push(entry);
  }

  /** 获取所有记录（按插入顺序） */
  getEntries(): TimelineEntry[] {
    return [...this.entries];
  }

  /** 所有执行的总耗时（毫秒） */
  totalDuration(): number {
    return this.entries.reduce((sum, e) => sum + (e.endMs - e.startMs), 0);
  }

  /** 耗时最长的记录，无记录返回 null */
  longestExecution(): TimelineEntry | null {
    if (this.entries.length === 0) return null;
    return this.entries.reduce((prev, cur) => {
      return (cur.endMs - cur.startMs) > (prev.endMs - prev.startMs) ? cur : prev;
    });
  }

  /** 失败记录数量 */
  failureCount(): number {
    return this.entries.filter(e => !e.success).length;
  }

  /** 按工具名过滤 */
  filterByTool(toolName: string): TimelineEntry[] {
    return this.entries.filter(e => e.toolName === toolName);
  }

  /** 清空所有记录 */
  clear(): void {
    this.entries = [];
  }
}
