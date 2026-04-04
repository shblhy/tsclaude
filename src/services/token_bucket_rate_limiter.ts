/**
 * TokenBucketRateLimiter - 令牌桶限流器
 *
 * 基于令牌桶算法的请求限流：
 * - 桶有固定容量，以固定速率补充令牌
 * - 每次请求消耗指定数量令牌
 * - 令牌不足时拒绝请求
 */

export interface TokenBucketOptions {
  capacity: number;
  refillRate: number; // tokens per second
}

export class TokenBucketRateLimiter {
  private tokens: number;
  private readonly capacity: number;
  private readonly refillRate: number;
  private lastRefillTime: number;

  constructor(options: TokenBucketOptions) {
    this.capacity = options.capacity;
    this.refillRate = options.refillRate;
    this.tokens = options.capacity;
    this.lastRefillTime = Date.now();
  }

  private refill(): void {
    const now = Date.now();
    const elapsed = (now - this.lastRefillTime) / 1000;
    const newTokens = elapsed * this.refillRate;
    this.tokens = Math.min(this.capacity, this.tokens + newTokens);
    this.lastRefillTime = now;
  }

  tryConsume(count = 1): boolean {
    this.refill();
    if (this.tokens < count) return false;
    this.tokens -= count;
    return true;
  }

  available(): number {
    this.refill();
    return Math.floor(this.tokens);
  }

  reset(): void {
    this.tokens = this.capacity;
    this.lastRefillTime = Date.now();
  }

  /** For testing: advance internal clock by ms */
  advanceTime(ms: number): void {
    this.lastRefillTime -= ms;
    this.refill();
  }
}
