/**
 * TokenBucket - 令牌桶
 *
 * 按固定速率补充令牌的速率限制器，支持突发流量控制。
 */

export interface TokenBucketOptions {
  capacity: number;
  refillRate: number;
  refillIntervalMs: number;
}

export class TokenBucket {
  private tokens: number;
  private lastRefill: number = Date.now();

  constructor(private readonly options: TokenBucketOptions) {
    this.tokens = options.capacity;
  }

  consume(count = 1): boolean {
    this.refill();
    if (this.tokens < count) return false;
    this.tokens -= count;
    return true;
  }

  available(): number {
    this.refill();
    return this.tokens;
  }

  private refill(): void {
    const now = Date.now();
    const elapsed = now - this.lastRefill;
    const intervals = Math.floor(elapsed / this.options.refillIntervalMs);
    if (intervals > 0) {
      this.tokens = Math.min(
        this.options.capacity,
        this.tokens + intervals * this.options.refillRate
      );
      this.lastRefill += intervals * this.options.refillIntervalMs;
    }
  }
}
