/**
 * API 请求去重缓存
 *
 * 在短时间窗口内防止重复发送完全相同的请求：
 * - 基于 key 的结果缓存（TTL 窗口）
 * - 飞行中去重（并发相同请求共享同一 Promise）
 * - 失败不缓存（自动重试下一次请求）
 * - LRU 驱逐（maxEntries 限制内存占用）
 * - 精确统计（totalRequests / dedupHits / actualCalls）
 */

/** 去重统计 */
export interface DedupStats {
  /** 总请求次数 */
  totalRequests: number;
  /** 命中缓存（去重）次数 */
  dedupHits: number;
  /** 实际执行次数 */
  actualCalls: number;
}

/** 去重缓存选项 */
export interface ApiRequestDedupOptions {
  /** 缓存有效窗口（毫秒），默认 5000ms */
  windowMs?: number;
  /** 最大缓存条目数（LRU），默认 100 */
  maxEntries?: number;
}

/** 内部缓存条目 */
interface CacheEntry<T> {
  /** 缓存值 */
  value: T;
  /** 过期时间戳 */
  expiresAt: number;
  /** 最近访问时间（用于 LRU） */
  lastAccessed: number;
}

/** 内部飞行中条目 */
interface InFlightEntry<T> {
  promise: Promise<T>;
}

/**
 * API 请求去重缓存
 *
 * @example
 * const dedup = new ApiRequestDedup({ windowMs: 5000 });
 * const result = await dedup.call('my-key', () => fetchFromApi());
 */
export class ApiRequestDedup<T = unknown> {
  private readonly windowMs: number;
  private readonly maxEntries: number;

  /** 结果缓存（key → 值 + 过期时间） */
  private cache = new Map<string, CacheEntry<T>>();

  /** 飞行中请求（防止并发重复） */
  private inFlight = new Map<string, InFlightEntry<T>>();

  /** 统计计数 */
  private stats: DedupStats = {
    totalRequests: 0,
    dedupHits: 0,
    actualCalls: 0,
  };

  constructor(options: ApiRequestDedupOptions = {}) {
    this.windowMs = options.windowMs ?? 5000;
    this.maxEntries = options.maxEntries ?? 100;
  }

  /**
   * 执行请求（带去重）
   *
   * @param key 请求唯一标识
   * @param fn  实际执行函数（仅在缓存未命中时调用）
   * @returns   结果（可能来自缓存或飞行中去重）
   */
  async call(key: string, fn: () => Promise<T>): Promise<T> {
    this.stats.totalRequests++;

    // 1. 检查结果缓存
    const cached = this.cache.get(key);
    if (cached && Date.now() < cached.expiresAt) {
      this.stats.dedupHits++;
      cached.lastAccessed = Date.now();
      return cached.value;
    }

    // 过期条目清理
    if (cached) {
      this.cache.delete(key);
    }

    // 2. 检查飞行中请求（并发去重）
    const flying = this.inFlight.get(key);
    if (flying) {
      this.stats.dedupHits++;
      return flying.promise;
    }

    // 3. 发起新请求
    this.stats.actualCalls++;

    const promise = fn().then(
      (value) => {
        // 成功：写入缓存
        this.evictIfNeeded();
        this.cache.set(key, {
          value,
          expiresAt: Date.now() + this.windowMs,
          lastAccessed: Date.now(),
        });
        this.inFlight.delete(key);
        return value;
      },
      (err) => {
        // 失败：不缓存，清除飞行中
        this.inFlight.delete(key);
        throw err;
      },
    );

    this.inFlight.set(key, { promise });
    return promise;
  }

  /**
   * 使指定 key 的缓存失效
   */
  invalidate(key: string): void {
    this.cache.delete(key);
  }

  /**
   * 清空所有缓存（不重置统计）
   */
  clear(): void {
    this.cache.clear();
    // 飞行中请求不清除（它们仍在进行中）
  }

  /**
   * 获取统计数据（快照）
   */
  getStats(): DedupStats {
    return { ...this.stats };
  }

  /**
   * 重置统计计数
   */
  resetStats(): void {
    this.stats = { totalRequests: 0, dedupHits: 0, actualCalls: 0 };
  }

  /**
   * LRU 驱逐：超出 maxEntries 时移除最久未访问的条目
   */
  private evictIfNeeded(): void {
    if (this.cache.size < this.maxEntries) return;

    // 找出最久未访问的条目
    let oldestKey: string | undefined;
    let oldestTime = Infinity;

    for (const [k, entry] of this.cache.entries()) {
      if (entry.lastAccessed < oldestTime) {
        oldestTime = entry.lastAccessed;
        oldestKey = k;
      }
    }

    if (oldestKey !== undefined) {
      this.cache.delete(oldestKey);
    }
  }
}
