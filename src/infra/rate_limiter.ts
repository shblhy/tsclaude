/**
 * 第1层：基础设施层 - 速率限制器
 *
 * 基于令牌桶算法的速率限制：
 * - 固定容量令牌桶
 * - 恒定速率补充
 * - 突发允许（桶满时）
 * - 等待时间计算
 */

export interface RateLimiterOptions {
  /** 桶最大容量 */
  maxTokens: number;
  /** 每秒补充令牌数 */
  refillRate: number;
}

export class RateLimiter {
  private _maxTokens: number;
  private _tokens: number;
  private refillRate: number;
  private lastRefillTime: number;

  constructor(options: RateLimiterOptions) {
    this._maxTokens = options.maxTokens;
    this._tokens = options.maxTokens;
    this.refillRate = options.refillRate;
    this.lastRefillTime = performance.now();
  }

  /** 当前可用令牌数 */
  get availableTokens(): number {
    this.refill();
    return Math.floor(this._tokens);
  }

  /** 尝试消耗令牌，成功返回 true */
  tryConsume(count = 1): boolean {
    this.refill();
    if (this._tokens >= count) {
      this._tokens -= count;
      return true;
    }
    return false;
  }

  /** 计算消耗 count 个令牌需要等待的毫秒数 */
  getWaitTimeMs(count = 1): number {
    this.refill();
    if (this._tokens >= count) return 0;
    if (this.refillRate === 0) return Infinity;
    const needed = count - this._tokens;
    return Math.ceil((needed / this.refillRate) * 1000);
  }

  /** 重置为满桶 */
  reset(): void {
    this._tokens = this._maxTokens;
    this.lastRefillTime = performance.now();
  }

  private refill(): void {
    const now = performance.now();
    const elapsed = (now - this.lastRefillTime) / 1000; // seconds
    const newTokens = elapsed * this.refillRate;
    this._tokens = Math.min(this._maxTokens, this._tokens + newTokens);
    this.lastRefillTime = now;
  }
}
