/**
 * RateLimiter - 速率限制器
 *
 * 基于滑动时间窗口的请求速率限制，支持 tryAcquire 和剩余次数查询。
 */

export interface RateLimiterOptions {
  maxRequests: number;
  windowMs: number;
}

export class RateLimiter {
  private count = 0;
  private windowStart = Date.now();

  constructor(private readonly options: RateLimiterOptions) {}

  tryAcquire(): boolean {
    this.evictIfExpired();
    if (this.count >= this.options.maxRequests) return false;
    this.count++;
    return true;
  }

  remaining(): number {
    this.evictIfExpired();
    return Math.max(0, this.options.maxRequests - this.count);
  }

  reset(): void {
    this.count = 0;
    this.windowStart = Date.now();
  }

  private evictIfExpired(): void {
    const now = Date.now();
    if (now - this.windowStart >= this.options.windowMs) {
      this.count = 0;
      this.windowStart = now;
    }
  }
}
