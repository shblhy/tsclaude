/**
 * TelemetrySpanTracker
 *
 * 对应 Claude Code 遥测系统的 span 追踪能力：
 * 追踪 API 调用、工具执行、压缩操作等关键操作的耗时与状态。
 */

export enum SpanStatus {
  Success = 'success',
  Error = 'error',
  Cancelled = 'cancelled',
}

export interface SpanRecord {
  id: string;
  name: string;
  startMs: number;
  endMs: number;
  durationMs: number;
  status: SpanStatus;
  attributes?: Record<string, unknown>;
}

interface ActiveSpan {
  id: string;
  name: string;
  startMs: number;
  attributes: Record<string, unknown>;
}

let spanCounter = 0;

export class TelemetrySpanTracker {
  private readonly active = new Map<string, ActiveSpan>();
  private readonly finished: SpanRecord[] = [];

  /** 开始一个 span，返回 span id */
  startSpan(name: string): string {
    const id = `span-${++spanCounter}-${Date.now()}`;
    this.active.set(id, { id, name, startMs: Date.now(), attributes: {} });
    return id;
  }

  /** 结束 span，记录耗时和状态 */
  endSpan(id: string, status: SpanStatus = SpanStatus.Success): void {
    const active = this.active.get(id);
    if (!active) return;
    const endMs = Date.now();
    this.finished.push({
      id,
      name: active.name,
      startMs: active.startMs,
      endMs,
      durationMs: endMs - active.startMs,
      status,
      attributes: { ...active.attributes },
    });
    this.active.delete(id);
  }

  /** 为活跃 span 设置属性 */
  setAttributes(id: string, attrs: Record<string, unknown>): void {
    const span = this.active.get(id);
    if (!span) return;
    Object.assign(span.attributes, attrs);
  }

  /** 获取已结束的 span */
  getSpan(id: string): SpanRecord | undefined {
    return this.finished.find((s) => s.id === id);
  }

  /** 按名称获取已结束的 spans */
  getSpansByName(name: string): SpanRecord[] {
    return this.finished.filter((s) => s.name === name);
  }

  /** 获取所有已结束的 spans */
  getAllSpans(): SpanRecord[] {
    return [...this.finished];
  }

  /** 按名称统计 */
  getStats(name: string): { count: number; averageDurationMs: number } {
    const spans = this.getSpansByName(name);
    if (spans.length === 0) return { count: 0, averageDurationMs: 0 };
    const total = spans.reduce((sum, s) => sum + s.durationMs, 0);
    return { count: spans.length, averageDurationMs: total / spans.length };
  }

  /** 清除所有记录 */
  clear(): void {
    this.active.clear();
    this.finished.length = 0;
  }
}
