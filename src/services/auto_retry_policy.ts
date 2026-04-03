/**
 * 第3层：业务逻辑层 - 自动重试策略决策器
 *
 * 对应 Claude Code 的 retry.ts / circuit_breaker.ts 中的重试决策逻辑。
 * 根据 HTTP 状态码或错误类型，决定是否重试、等待多久。
 *
 * 策略：
 * - 429 / 529（rate limit / overload）→ 指数退避重试
 * - 5xx（server error）→ 指数退避重试
 * - 4xx（client error / auth）→ 不重试
 * - ECONNRESET / network error → 重试
 * - 超过 maxAttempts → 停止
 */

export const enum ErrorCategory {
  RateLimit = 'rate_limit',
  Overload = 'overload',
  ServerError = 'server_error',
  ClientError = 'client_error',
  AuthError = 'auth_error',
  NetworkError = 'network_error',
  Unknown = 'unknown',
}

export interface RetryDecision {
  shouldRetry: boolean;
  category: ErrorCategory;
  /** 重试前等待毫秒数 */
  delayMs: number;
  /** 原因说明 */
  reason: string;
}

interface Options {
  /** 最大尝试次数（含首次），默认 4 */
  maxAttempts?: number;
  /** 基础退避延迟毫秒，默认 1000 */
  baseDelayMs?: number;
  /** 最大延迟毫秒，默认 30000 */
  maxDelayMs?: number;
}

const NETWORK_ERROR_CODES = new Set(['ECONNRESET', 'ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', 'EPIPE']);

export class AutoRetryPolicy {
  private readonly maxAttempts: number;
  private readonly baseDelayMs: number;
  private readonly maxDelayMs: number;

  constructor(options: Options = {}) {
    this.maxAttempts = options.maxAttempts ?? 4;
    this.baseDelayMs = options.baseDelayMs ?? 1000;
    this.maxDelayMs = options.maxDelayMs ?? 30_000;
  }

  /**
   * 根据 HTTP 状态码决定是否重试。
   * @param statusCode HTTP 状态码
   * @param message 错误信息
   * @param attempt 当前已尝试次数（0 = 首次）
   */
  decide(statusCode: number, message: string, attempt: number): RetryDecision {
    const category = this._categorizeStatus(statusCode, message);
    return this._buildDecision(category, attempt);
  }

  /**
   * 根据 Error 对象决定是否重试（网络错误）。
   */
  decideFromError(error: Error, attempt: number): RetryDecision {
    const code = (error as NodeJS.ErrnoException).code ?? '';
    const msg = error.message ?? '';
    const isNetwork = NETWORK_ERROR_CODES.has(code) ||
      msg.includes('ECONNRESET') || msg.includes('network') || msg.includes('socket');
    const category = isNetwork
      ? ErrorCategory.NetworkError
      : ErrorCategory.Unknown;
    return this._buildDecision(category, attempt);
  }

  private _categorizeStatus(status: number, message: string): ErrorCategory {
    if (status === 401 || status === 403) return ErrorCategory.AuthError;
    if (status === 429) return ErrorCategory.RateLimit;
    if (status === 529 || message.toLowerCase().includes('overload')) return ErrorCategory.Overload;
    if (status >= 500) return ErrorCategory.ServerError;
    if (status >= 400) return ErrorCategory.ClientError;
    return ErrorCategory.Unknown;
  }

  private _buildDecision(category: ErrorCategory, attempt: number): RetryDecision {
    const retryable = (
      category === ErrorCategory.RateLimit ||
      category === ErrorCategory.Overload ||
      category === ErrorCategory.ServerError ||
      category === ErrorCategory.NetworkError
    );

    if (!retryable) {
      return { shouldRetry: false, category, delayMs: 0, reason: `${category}: not retryable` };
    }

    if (attempt >= this.maxAttempts) {
      return { shouldRetry: false, category, delayMs: 0, reason: `max attempts (${this.maxAttempts}) reached` };
    }

    const delay = Math.min(
      this.baseDelayMs * Math.pow(2, attempt),
      this.maxDelayMs,
    );

    return {
      shouldRetry: true,
      category,
      delayMs: delay,
      reason: `${category}: retry after ${delay}ms`,
    };
  }
}
