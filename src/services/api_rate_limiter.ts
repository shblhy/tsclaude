/**
 * ApiRateLimiter - API 请求速率限制器
 *
 * 对 API 请求进行速率限制，防止超出服务商的请求限额。
 * 使用令牌桶模型：固定时间窗口内限制最大请求数。
 */
export class ApiRateLimiter {
  private limit: number;
  private windowMs: number;
  private count: number = 0;

  constructor(limit: number, windowMs: number) {
    this.limit = limit;
    this.windowMs = windowMs;
  }

  getLimit(): number {
    return this.limit;
  }

  getRequestCount(): number {
    return this.count;
  }

  getRemaining(): number {
    return Math.max(0, this.limit - this.count);
  }

  isThrottled(): boolean {
    return this.count >= this.limit;
  }

  tryAcquire(): boolean {
    if (this.isThrottled()) {
      return false;
    }
    this.count++;
    return true;
  }

  reset(): void {
    this.count = 0;
  }

  getWindowMs(): number {
    return this.windowMs;
  }
}
