/**
 * 第3层：业务逻辑层 - 速率限制器
 *
 * 核心职责：
 * - 令牌桶算法
 * - 速率控制
 * - 时间窗口管理
 */

export interface RateLimiterOptions {
  max: number;
  window: number;
}

export class RateLimiter {
  private tokens: number;
  private lastRefill: number;
  private readonly max: number;
  private readonly window: number;

  constructor(options: RateLimiterOptions) {
    this.max = options.max;
    this.window = options.window;
    this.tokens = options.max;
    this.lastRefill = Date.now();
  }

  async acquire(): Promise<boolean> {
    while (true) {
      this.refill();

      if (this.tokens > 0) {
        this.tokens--;
        return true;
      }

      const waitTime = this.window - (Date.now() - this.lastRefill);
      if (waitTime > 0) {
        await new Promise(r => setTimeout(r, waitTime));
      }
    }
  }

  tryAcquire(): boolean {
    this.refill();

    if (this.tokens > 0) {
      this.tokens--;
      return true;
    }

    return false;
  }

  private refill(): void {
    const now = Date.now();
    const elapsed = now - this.lastRefill;

    if (elapsed >= this.window) {
      this.tokens = this.max;
      this.lastRefill = now;
    }
  }

  get remaining(): number {
    this.refill();
    return this.tokens;
  }
}
