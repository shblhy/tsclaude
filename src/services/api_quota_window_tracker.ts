/**
 * 第3层：业务逻辑层 - ApiQuotaWindowTracker
 *
 * 核心职责：
 * - 基于滑动时间窗口追踪 API 请求数量
 * - 判断是否超出配额上限
 * - 提供剩余请求数和使用率统计
 */

export interface ApiQuotaWindowTrackerOptions {
  windowMs: number;   // 时间窗口大小（毫秒）
  maxRequests: number; // 窗口内允许的最大请求数
}

export interface QuotaStats {
  count: number;
  max: number;
  remaining: number;
  windowMs: number;
  usagePercentage: number;
}

export class ApiQuotaWindowTracker {
  private readonly windowMs: number;
  private readonly maxRequests: number;
  private timestamps: number[] = [];

  constructor(options: ApiQuotaWindowTrackerOptions) {
    this.windowMs = options.windowMs;
    this.maxRequests = options.maxRequests;
  }

  /**
   * 记录一次 API 请求
   */
  record(timestamp: number = Date.now()): void {
    this.evict(timestamp);
    this.timestamps.push(timestamp);
  }

  /**
   * 当前窗口内的请求数（自动清理过期记录）
   */
  requestCount(now: number = Date.now()): number {
    this.evict(now);
    return this.timestamps.length;
  }

  /**
   * 是否还在配额内（未超出 maxRequests）
   */
  isWithinQuota(now: number = Date.now()): boolean {
    return this.requestCount(now) < this.maxRequests;
  }

  /**
   * 剩余可用请求数
   */
  remaining(now: number = Date.now()): number {
    return Math.max(0, this.maxRequests - this.requestCount(now));
  }

  /**
   * 使用率百分比（0-100）
   */
  usagePercentage(now: number = Date.now()): number {
    return Math.round((this.requestCount(now) / this.maxRequests) * 100);
  }

  /**
   * 统计快照
   */
  stats(now: number = Date.now()): QuotaStats {
    const count = this.requestCount(now);
    return {
      count,
      max: this.maxRequests,
      remaining: Math.max(0, this.maxRequests - count),
      windowMs: this.windowMs,
      usagePercentage: Math.round((count / this.maxRequests) * 100),
    };
  }

  /**
   * 重置所有记录
   */
  reset(): void {
    this.timestamps = [];
  }

  /**
   * 清理超出时间窗口的记录
   */
  private evict(now: number): void {
    const cutoff = now - this.windowMs;
    this.timestamps = this.timestamps.filter(t => t > cutoff);
  }
}
