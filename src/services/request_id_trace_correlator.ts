/**
 * RequestIdTraceCorrelator - 请求 ID 与追踪 ID 双向关联器
 *
 * 维护 API requestId 与 OpenTelemetry traceId 之间的双向映射，
 * 支持在日志和告警中快速定位请求的完整追踪链路。
 * 对应 Claude Code 中 telemetry span 与 API 请求 ID 的关联逻辑。
 */

export interface CorrelationEntry {
  requestId: string;
  traceId: string;
}

export class RequestIdTraceCorrelator {
  private forward: Map<string, string> = new Map(); // requestId -> traceId
  private reverse: Map<string, string> = new Map(); // traceId -> requestId

  /** 记录 requestId 与 traceId 的关联 */
  record(requestId: string, traceId: string): void {
    // Remove old reverse mapping if requestId already existed
    const oldTrace = this.forward.get(requestId);
    if (oldTrace !== undefined) {
      this.reverse.delete(oldTrace);
    }
    this.forward.set(requestId, traceId);
    this.reverse.set(traceId, requestId);
  }

  /** 通过 requestId 查找 traceId */
  getTraceId(requestId: string): string | undefined {
    return this.forward.get(requestId);
  }

  /** 通过 traceId 查找 requestId */
  getRequestId(traceId: string): string | undefined {
    return this.reverse.get(traceId);
  }

  /** 移除指定 requestId 的关联（正向 + 反向） */
  remove(requestId: string): void {
    const traceId = this.forward.get(requestId);
    if (traceId !== undefined) {
      this.reverse.delete(traceId);
    }
    this.forward.delete(requestId);
  }

  /** 是否存在该 requestId 的记录 */
  hasRequest(requestId: string): boolean {
    return this.forward.has(requestId);
  }

  /** 记录条数 */
  size(): number {
    return this.forward.size;
  }

  /** 列出所有关联条目 */
  list(): CorrelationEntry[] {
    return Array.from(this.forward.entries()).map(([requestId, traceId]) => ({
      requestId,
      traceId,
    }));
  }

  /** 清空所有记录 */
  clear(): void {
    this.forward.clear();
    this.reverse.clear();
  }
}
