/**
 * ErrorBoundaryHandler - 错误边界处理器
 *
 * 对应 Claude Code 顶层错误捕获、分类与恢复机制
 */

export type BoundaryErrorType =
  | 'network'
  | 'permission'
  | 'api'
  | 'tool'
  | 'user'
  | 'unknown';

type ErrorRecord = {
  error: Error;
  type: BoundaryErrorType;
  timestamp: number;
};

const RETRY_TYPES = new Set<BoundaryErrorType>(['network', 'api']);

export class ErrorBoundaryHandler {
  private readonly _handlers = new Map<BoundaryErrorType, (e: Error) => void>();
  private _fallback: ((e: Error) => void) | null = null;
  private _shutdown: (() => void) | null = null;
  private readonly _history: ErrorRecord[] = [];
  private readonly _maxHistory: number;

  constructor(opts: { maxHistory?: number } = {}) {
    this._maxHistory = opts.maxHistory ?? 100;
  }

  classify(err: Error): BoundaryErrorType {
    const msg = err.message.toLowerCase();
    if (msg.includes('econnrefused') || msg.includes('enotfound') || msg.includes('etimedout')) {
      return 'network';
    }
    if (msg.includes('eacces') || msg.includes('permission denied') || msg.includes('eperm')) {
      return 'permission';
    }
    if (msg.includes('429') || msg.includes('rate limit') || msg.includes('overloaded')) {
      return 'api';
    }
    if (msg.includes('tool') || msg.includes('command not found')) {
      return 'tool';
    }
    return 'unknown';
  }

  on(type: BoundaryErrorType, handler: (e: Error) => void): void {
    this._handlers.set(type, handler);
  }

  onFallback(handler: (e: Error) => void): void {
    this._fallback = handler;
  }

  onShutdown(cb: () => void): void {
    this._shutdown = cb;
  }

  handle(err: Error): void {
    const type = this.classify(err);
    this._record(err, type);
    const handler = this._handlers.get(type);
    if (handler) {
      handler(err);
    } else {
      this._fallback?.(err);
    }
  }

  handleFatal(err: Error): void {
    const type = this.classify(err);
    this._record(err, type);
    this._shutdown?.();
  }

  shouldRetry(err: Error): boolean {
    return RETRY_TYPES.has(this.classify(err));
  }

  history(): ErrorRecord[] {
    return [...this._history];
  }

  private _record(err: Error, type: BoundaryErrorType): void {
    this._history.push({ error: err, type, timestamp: Date.now() });
    while (this._history.length > this._maxHistory) {
      this._history.shift();
    }
  }
}
