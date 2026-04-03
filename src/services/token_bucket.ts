/**
 * 第3层：服务层 - 令牌桶算法
 *
 * Token Bucket 流量控制：
 * - 固定容量的令牌桶
 * - 按固定速率补充令牌
 * - 消费令牌时检查可用性
 * - 支持等待令牌补充
 */

export interface TokenBucketOptions {
  capacity: number;
  refillRate: number;
}

export class TokenBucket {
  private tokens: number;
  private capacity: number;
  private refillRate: number;
  private lastRefill: number;

  constructor(options: TokenBucketOptions) {
    this.capacity = options.capacity;
    this.refillRate = options.refillRate;
    this.tokens = this.capacity;
    this.lastRefill = Date.now();
  }

  private refill(): void {
    const now = Date.now();
    const elapsed = now - this.lastRefill;
    const tokensToAdd = (elapsed / 1000) * this.refillRate;

    if (tokensToAdd > 0) {
      this.tokens = Math.min(this.capacity, this.tokens + tokensToAdd);
      this.lastRefill = now;
    }
  }

  tryConsume(count: number = 1): boolean {
    this.refill();

    if (this.tokens >= count) {
      this.tokens -= count;
      return true;
    }

    return false;
  }

  async consume(count: number = 1): Promise<void> {
    while (!this.tryConsume(count)) {
      const needed = count - this.tokens;
      const waitMs = (needed / this.refillRate) * 1000;
      await new Promise(r => setTimeout(r, Math.max(10, waitMs)));
    }
  }

  getAvailable(): number {
    this.refill();
    return Math.floor(this.tokens);
  }

  reset(): void {
    this.tokens = this.capacity;
    this.lastRefill = Date.now();
  }
}
