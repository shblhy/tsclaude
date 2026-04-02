/**
 * 第1层：基础设施层 - RateLimiter
 *
 * 核心职责：
 * - 滑动窗口限流
 * - acquire（等待）和 tryAcquire（立即返回）
 */

export interface RateLimiterOptions {
  maxRequests: number;
  windowMs: number;
}

export class RateLimiter {
  private requests: number[] = [];

  constructor(private options: RateLimiterOptions) {}

  async acquire(): Promise<boolean> {
    while (!this.tryAcquire()) {
      await new Promise(resolve => setTimeout(resolve, 10));
    }
    return true;
  }

  tryAcquire(): boolean {
    const now = Date.now();
    const windowStart = now - this.options.windowMs;

    this.requests = this.requests.filter(time => time > windowStart);

    if (this.requests.length < this.options.maxRequests) {
      this.requests.push(now);
      return true;
    }

    return false;
  }
}
