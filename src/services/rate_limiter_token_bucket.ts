/**
 * RateLimiterTokenBucket - 令牌桶限流器
 *
 * 经典令牌桶算法实现。桶有固定容量，以恒定速率填充令牌。
 * 每次请求消耗指定数量的令牌，令牌不足时拒绝请求。
 */

export interface TokenBucketOptions {
  /** 桶的最大容量 */
  capacity: number;
  /** 每秒填充的令牌数 */
  refillRate: number;
}

export class RateLimiterTokenBucket {
  private tokens: number;
  private readonly capacity: number;
  private readonly refillRate: number;

  constructor(options: TokenBucketOptions) {
    if (options.capacity <= 0) throw new Error('Capacity must be positive');
    if (options.refillRate <= 0) throw new Error('RefillRate must be positive');
    this.capacity = options.capacity;
    this.refillRate = options.refillRate;
    this.tokens = options.capacity;
  }

  /** 尝试消耗指定数量的令牌，成功返回 true */
  consume(count: number = 1): boolean {
    if (count <= 0) throw new Error('Count must be positive');
    if (this.tokens < count) return false;
    this.tokens -= count;
    return true;
  }

  /** 手动添加令牌（模拟时间流逝） */
  addTokens(count: number): void {
    this.tokens = Math.min(this.capacity, this.tokens + count);
  }

  /** 返回当前可用令牌数 */
  available(): number {
    return this.tokens;
  }

  /** 获取令牌填充速率 */
  getRefillRate(): number {
    return this.refillRate;
  }

  /** 获取桶容量 */
  getCapacity(): number {
    return this.capacity;
  }
}
