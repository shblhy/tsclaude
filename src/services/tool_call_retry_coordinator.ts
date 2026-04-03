/**
 * 第3层：服务层 - 工具调用重试协调器
 *
 * 对应 Claude Code 的工具调用失败重试管理
 * 跟踪工具调用失败次数，决定是否重试以及重试策略
 */

export interface RetryCoordinatorOptions {
  maxRetries: number;
  baseDelayMs?: number;
}

interface ToolState {
  retryCount: number;
  lastError: string | null;
}

// Patterns that indicate transient (retryable) errors
const TRANSIENT_PATTERNS = [
  /timeout/i,
  /rate.?limit/i,
  /too.?many.?request/i,
  /service.?unavailable/i,
  /temporarily/i,
  /connection/i,
  /network/i,
  /econnreset/i,
  /etimedout/i,
];

export class ToolCallRetryCoordinator {
  private _tools = new Map<string, ToolState>();
  private readonly _maxRetries: number;
  private readonly _baseDelayMs: number;

  constructor(opts: RetryCoordinatorOptions) {
    this._maxRetries = opts.maxRetries;
    this._baseDelayMs = opts.baseDelayMs ?? 1000;
  }

  getRetryCount(toolCallId: string): number {
    return this._tools.get(toolCallId)?.retryCount ?? 0;
  }

  shouldRetry(toolCallId: string): boolean {
    return this.getRetryCount(toolCallId) < this._maxRetries;
  }

  lastError(toolCallId: string): string | null {
    return this._tools.get(toolCallId)?.lastError ?? null;
  }

  recordFailure(toolCallId: string, error: string): void {
    const state = this._tools.get(toolCallId) ?? { retryCount: 0, lastError: null };
    this._tools.set(toolCallId, {
      retryCount: state.retryCount + 1,
      lastError: error,
    });
  }

  recordSuccess(toolCallId: string): void {
    this._tools.delete(toolCallId);
  }

  get totalFailures(): number {
    let total = 0;
    for (const s of this._tools.values()) total += s.retryCount;
    return total;
  }

  get exhaustedTools(): string[] {
    const result: string[] = [];
    for (const [id, state] of this._tools) {
      if (state.retryCount >= this._maxRetries) result.push(id);
    }
    return result;
  }

  retryDelayMs(toolCallId: string): number {
    const count = this.getRetryCount(toolCallId);
    return this._baseDelayMs * Math.pow(2, count - 1);
  }

  isRetryableError(error: string): boolean {
    return TRANSIENT_PATTERNS.some(p => p.test(error));
  }

  reset(): void {
    this._tools.clear();
  }
}
