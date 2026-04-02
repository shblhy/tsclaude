/**
 * 第3层：业务逻辑层 - API 响应时间追踪
 *
 * 追踪每轮 API 调用的延迟指标：
 * - TTFT (Time To First Token): 首个 token 延迟
 * - 总响应时间
 * - 吞吐量 (tokens/sec)
 * - 百分位数统计 (P50, P95)
 */

/** 单次响应计时 */
export interface ResponseTiming {
  ttftMs: number;
  totalMs: number;
  outputTokens: number;
  timestamp: number;
}

/** 进行中的请求 */
interface PendingRequest {
  startTime: number;
  firstTokenTime?: number;
}

export class ResponseTimeTracker {
  private _timings: ResponseTiming[] = [];
  private _pending = new Map<string, PendingRequest>();
  private _nextId = 1;

  /** 直接记录一条完成的计时 */
  record(timing: { ttftMs: number; totalMs: number; outputTokens: number }): void {
    this._timings.push({
      ttftMs: timing.ttftMs,
      totalMs: timing.totalMs,
      outputTokens: timing.outputTokens,
      timestamp: Date.now(),
    });
  }

  /** 开始计时，返回请求 ID */
  startRequest(): string {
    const id = `req_${this._nextId++}`;
    this._pending.set(id, { startTime: Date.now() });
    return id;
  }

  /** 标记首个 token 到达 */
  firstToken(id: string): void {
    const pending = this._pending.get(id);
    if (pending) {
      pending.firstTokenTime = Date.now();
    }
  }

  /** 请求完成，记录计时 */
  endRequest(id: string, outputTokens: number): void {
    const pending = this._pending.get(id);
    if (!pending) return;
    this._pending.delete(id);

    const now = Date.now();
    const totalMs = now - pending.startTime;
    const ttftMs = pending.firstTokenTime
      ? pending.firstTokenTime - pending.startTime
      : totalMs;

    this._timings.push({
      ttftMs,
      totalMs,
      outputTokens,
      timestamp: now,
    });
  }

  count(): number {
    return this._timings.length;
  }

  /** 获取所有计时记录的副本 */
  timings(): ResponseTiming[] {
    return this._timings.map(t => ({ ...t }));
  }

  /** 平均 TTFT（毫秒） */
  avgTtftMs(): number {
    if (this._timings.length === 0) return 0;
    return Math.round(this._timings.reduce((s, t) => s + t.ttftMs, 0) / this._timings.length);
  }

  /** 平均总响应时间（毫秒） */
  avgTotalMs(): number {
    if (this._timings.length === 0) return 0;
    return Math.round(this._timings.reduce((s, t) => s + t.totalMs, 0) / this._timings.length);
  }

  /** 平均吞吐量（tokens/sec，基于生成阶段时间） */
  avgThroughput(): number {
    let totalTokens = 0;
    let totalGenTimeMs = 0;

    for (const t of this._timings) {
      const genTimeMs = t.totalMs - t.ttftMs;
      if (genTimeMs > 0) {
        totalTokens += t.outputTokens;
        totalGenTimeMs += genTimeMs;
      }
    }

    if (totalGenTimeMs === 0) return 0;
    return (totalTokens / totalGenTimeMs) * 1000;
  }

  /** TTFT 百分位数 */
  percentileTtft(p: number): number {
    if (this._timings.length === 0) return 0;
    const sorted = this._timings.map(t => t.ttftMs).sort((a, b) => a - b);
    const idx = Math.ceil((p / 100) * sorted.length) - 1;
    return sorted[Math.max(0, idx)];
  }

  /** 清空 */
  reset(): void {
    this._timings = [];
    this._pending.clear();
  }

  /** 格式化摘要 */
  formatSummary(): string {
    if (this._timings.length === 0) {
      return '响应时间统计：暂无记录（0 轮）';
    }

    const lines: string[] = [];
    lines.push(`响应时间统计（${this.count()} 轮 API 调用）`);
    lines.push('');
    lines.push(`  平均 TTFT（首token延迟）: ${this.avgTtftMs()}ms`);
    lines.push(`  平均总响应时间:           ${this.avgTotalMs()}ms`);
    lines.push(`  平均吞吐量:               ${this.avgThroughput().toFixed(1)} tokens/s`);

    if (this._timings.length >= 10) {
      lines.push(`  P50 TTFT:                 ${this.percentileTtft(50)}ms`);
      lines.push(`  P95 TTFT:                 ${this.percentileTtft(95)}ms`);
    }

    return lines.join('\n');
  }
}
