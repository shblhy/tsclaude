/**
 * ApiRateLimiter - API 速率限制器
 *
 * 对应 Claude Code 中的 API 访问速率控制功能。
 * 基于滑动窗口（简化为固定计数）对每个客户端 ID 进行请求限流。
 */

export interface RateLimiterOptions {
  /** 时间窗口内的最大请求数 */
  maxRequests: number;
  /** 时间窗口大小（毫秒）—— 保留备用，当前简化版仅用计数 */
  windowMs: number;
}

interface ClientRecord {
  count: number;
}

export class ApiRateLimiter {
  private readonly maxRequests: number;
  private readonly windowMs: number;
  private readonly records = new Map<string, ClientRecord>();

  constructor(options: RateLimiterOptions) {
    this.maxRequests = options.maxRequests;
    this.windowMs = options.windowMs;
  }

  /**
   * 判断该客户端本次请求是否允许通过。
   * 如果允许，内部计数加 1；如果超限则拒绝（计数不增加）。
   */
  isAllowed(clientId: string): boolean {
    const record = this.getOrCreate(clientId);
    if (record.count >= this.maxRequests) {
      return false;
    }
    record.count += 1;
    return true;
  }

  /** 返回该客户端在当前窗口内的剩余可用请求数 */
  getRemainingRequests(clientId: string): number {
    const record = this.records.get(clientId);
    if (!record) return this.maxRequests;
    return Math.max(0, this.maxRequests - record.count);
  }

  /** 返回该客户端在当前窗口内已消耗的请求数 */
  getRequestCount(clientId: string): number {
    return this.records.get(clientId)?.count ?? 0;
  }

  /** 重置某个客户端的计数器 */
  reset(clientId: string): void {
    this.records.delete(clientId);
  }

  /** 重置所有客户端的计数器 */
  resetAll(): void {
    this.records.clear();
  }

  private getOrCreate(clientId: string): ClientRecord {
    let record = this.records.get(clientId);
    if (!record) {
      record = { count: 0 };
      this.records.set(clientId, record);
    }
    return record;
  }
}
