/**
 * 第1层：基础设施层 - 重试策略
 *
 * 可配置的重试机制：指数退避、抖动、错误分类、回调。
 * 用于 API 调用和 MCP 连接的重试控制。
 *
 * 设计要点：
 * - 纯函数式：错误分类函数独立导出
 * - 可配置：maxRetries, baseDelay, maxDelay, jitter, 自定义条件
 * - 零依赖
 */

/** 错误分类结果 */
export type ErrorClass = 'retryable' | 'fatal' | 'unknown';

/** 可重试的 HTTP 状态码 */
const RETRYABLE_STATUS = new Set([429, 500, 502, 503, 504, 529]);

/** 可重试的网络错误码 */
const RETRYABLE_NETWORK = new Set(['ECONNRESET', 'ECONNREFUSED', 'ETIMEDOUT', 'EPIPE', 'ECONNABORTED']);

/** 判断 HTTP 状态码是否可重试 */
export function isRetryableHttpStatus(status: number): boolean {
  return RETRYABLE_STATUS.has(status);
}

/** 判断网络错误码是否可重试 */
export function isRetryableNetworkError(code: string): boolean {
  return RETRYABLE_NETWORK.has(code);
}

/** 对错误对象进行分类 */
export function classifyError(err: any): ErrorClass {
  if (!err) return 'unknown';

  const status = err.status ?? err.statusCode;
  if (typeof status === 'number') {
    return isRetryableHttpStatus(status) ? 'retryable' : 'fatal';
  }

  const code = err.code;
  if (typeof code === 'string' && isRetryableNetworkError(code)) {
    return 'retryable';
  }

  return 'unknown';
}

/** 重试配置选项 */
export interface RetryOptions {
  /** 最大重试次数（默认 3） */
  maxRetries?: number;
  /** 基础延迟毫秒（默认 1000） */
  baseDelayMs?: number;
  /** 最大延迟毫秒（默认 8000） */
  maxDelayMs?: number;
  /** 是否添加抖动（默认 true） */
  jitter?: boolean;
  /** 自定义重试条件（覆盖默认分类逻辑） */
  shouldRetryFn?: (err: any) => boolean;
  /** 重试回调 */
  onRetry?: (attempt: number, delay: number, error: any) => void;
}

export class RetryPolicy {
  private maxRetries: number;
  private baseDelayMs: number;
  private maxDelayMs: number;
  private jitter: boolean;
  private shouldRetryFn?: (err: any) => boolean;
  private onRetryCallback?: (attempt: number, delay: number, error: any) => void;

  constructor(options: RetryOptions = {}) {
    this.maxRetries = options.maxRetries ?? 3;
    this.baseDelayMs = options.baseDelayMs ?? 1000;
    this.maxDelayMs = options.maxDelayMs ?? 8000;
    this.jitter = options.jitter ?? true;
    this.shouldRetryFn = options.shouldRetryFn;
    this.onRetryCallback = options.onRetry;
  }

  /** 计算第 attempt 次重试的延迟（毫秒） */
  getDelay(attempt: number): number {
    const exponential = this.baseDelayMs * Math.pow(2, attempt);
    const capped = Math.min(exponential, this.maxDelayMs);
    if (!this.jitter) return capped;
    return Math.floor(Math.random() * capped);
  }

  /** 判断是否应重试 */
  shouldRetry(attempt: number, error: any): boolean {
    if (attempt >= this.maxRetries) return false;

    if (this.shouldRetryFn) {
      return this.shouldRetryFn(error);
    }

    const cls = classifyError(error);
    return cls === 'retryable';
  }

  /** 执行带重试的异步操作 */
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    let lastError: any;

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        return await fn();
      } catch (err: any) {
        lastError = err;

        if (!this.shouldRetry(attempt, err)) {
          throw err;
        }

        const delay = this.getDelay(attempt);
        this.onRetryCallback?.(attempt + 1, delay, err);
        await new Promise(r => setTimeout(r, delay));
      }
    }

    throw lastError;
  }
}
