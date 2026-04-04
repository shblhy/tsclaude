/**
 * TokenBucketRateLimiter - 令牌桶速率限制器
 *
 * 基于令牌桶算法，支持突发流量和平稳速率控制。
 */
export class TokenBucketRateLimiter {
  private tokens: number;
  private lastRefill: number;
  private capacity: number;
  private refillRate: number; // tokens per second

  constructor(capacity: number, refillRate: number, initialTokens?: number) {
    this.capacity = capacity;
    this.refillRate = refillRate;
    this.tokens = initialTokens !== undefined ? initialTokens : capacity;
    this.lastRefill = Date.now();
  }

  tryConsume(amount = 1): boolean {
    this.autoRefill();
    if (this.tokens >= amount) {
      this.tokens -= amount;
      return true;
    }
    return false;
  }

  availableTokens(): number {
    this.autoRefill();
    return this.tokens;
  }

  refill(elapsedMs: number): void {
    const added = (elapsedMs / 1000) * this.refillRate;
    this.tokens = Math.min(this.capacity, this.tokens + added);
  }

  reset(): void {
    this.tokens = this.capacity;
    this.lastRefill = Date.now();
  }

  private autoRefill(): void {
    const now = Date.now();
    const elapsed = now - this.lastRefill;
    if (elapsed > 0) {
      const added = (elapsed / 1000) * this.refillRate;
      this.tokens = Math.min(this.capacity, this.tokens + added);
      this.lastRefill = now;
    }
  }
}
