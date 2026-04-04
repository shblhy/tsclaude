/**
 * TokenBucketLimiter - 令牌桶限流器
 *
 * 经典令牌桶算法实现，支持平滑限流。
 * 令牌按固定速率补充，消耗时检查可用量。
 */

export class TokenBucketLimiter {
  private tokens: number;
  private lastRefillTime: number;

  /**
   * @param capacity  桶的最大容量
   * @param refillRate 每秒补充的令牌数
   */
  constructor(
    private readonly capacity: number,
    private readonly refillRate: number
  ) {
    this.tokens = capacity;
    this.lastRefillTime = Date.now();
  }

  /** 尝试消耗 count 个令牌，成功返回 true */
  tryConsume(count: number = 1, now: number = Date.now()): boolean {
    this.refill(now);
    if (this.tokens >= count) {
      this.tokens -= count;
      return true;
    }
    return false;
  }

  /** 返回当前可用令牌数 */
  availableTokens(now: number = Date.now()): number {
    this.refill(now);
    return this.tokens;
  }

  /** 重置令牌桶到满容量 */
  reset(): void {
    this.tokens = this.capacity;
    this.lastRefillTime = Date.now();
  }

  private refill(now: number): void {
    const elapsed = (now - this.lastRefillTime) / 1000;
    const added = elapsed * this.refillRate;
    this.tokens = Math.min(this.capacity, this.tokens + added);
    this.lastRefillTime = now;
  }
}
