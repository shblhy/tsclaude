/**
 * RetryPolicy - 可配置重试策略
 *
 * 支持：
 * - 最大重试次数
 * - 固定延迟 / 指数退避
 * - 错误过滤（只对特定错误重试）
 * - 重试事件钩子
 */

export type BackoffStrategy = "fixed" | "exponential" | "linear";

export interface RetryPolicyOptions {
  /** 最大重试次数（不含首次） */
  maxRetries: number;
  /** 初始延迟毫秒数 */
  delay: number;
  /** 退避策略：fixed | exponential | linear（默认 fixed） */
  strategy?: BackoffStrategy;
  /** 指数退避的底数（默认 2） */
  backoffBase?: number;
  /** 最大延迟上限（毫秒） */
  maxDelay?: number;
  /** 判断是否应重试的函数（返回 true 则重试） */
  shouldRetry?: (error: unknown, attempt: number) => boolean;
  /** 每次重试前回调 */
  onRetry?: (error: unknown, attempt: number, delay: number) => void;
}

export class RetryPolicy {
  private readonly opts: Required<RetryPolicyOptions>;

  constructor(options: RetryPolicyOptions) {
    this.opts = {
      strategy: "fixed",
      backoffBase: 2,
      maxDelay: Infinity,
      shouldRetry: () => true,
      onRetry: () => {},
      ...options,
    };
  }

  /** 执行函数，按策略重试 */
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    let lastError: unknown;
    for (let attempt = 0; attempt <= this.opts.maxRetries; attempt++) {
      try {
        return await fn();
      } catch (err) {
        lastError = err;
        if (attempt === this.opts.maxRetries) break;
        if (!this.opts.shouldRetry(err, attempt + 1)) break;
        const delay = Math.min(this.calcDelay(attempt), this.opts.maxDelay);
        this.opts.onRetry(err, attempt + 1, delay);
        await new Promise(r => setTimeout(r, delay));
      }
    }
    throw lastError;
  }

  /** 计算当前尝试次数对应的延迟 */
  calcDelay(attempt: number): number {
    switch (this.opts.strategy) {
      case "exponential":
        return this.opts.delay * Math.pow(this.opts.backoffBase, attempt);
      case "linear":
        return this.opts.delay * (attempt + 1);
      default:
        return this.opts.delay;
    }
  }
}
