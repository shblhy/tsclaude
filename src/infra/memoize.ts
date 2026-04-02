/**
 * 第1层：基础设施层 - Memoize 工具集
 *
 * 对应 Claude Code 的 src/utils/memoize.ts
 *
 * 核心职责：
 * - LRUCache: 固定大小的 LRU 缓存
 * - memoizeWithTTL: 带 TTL 的同步记忆化（write-through cache）
 * - memoizeWithTTLAsync: 带 TTL 的异步记忆化（含 in-flight 去重）
 * - memoizeWithLRU: 基于 LRU 的函数记忆化
 */

/**
 * 简单的 LRU (Least Recently Used) 缓存
 *
 * 当缓存满时，驱逐最久未访问的条目。
 * 使用 Map 的有序特性实现 O(1) 的 get/set/delete。
 */
export class LRUCache<K, V> {
  private cache = new Map<K, V>();

  constructor(private readonly maxSize: number) {}

  /**
   * 获取值并更新访问顺序
   */
  get(key: K): V | undefined {
    const value = this.cache.get(key);
    if (value === undefined) return undefined;
    // 移到末尾（最近使用）
    this.cache.delete(key);
    this.cache.set(key, value);
    return value;
  }

  /**
   * 查看值但不更新访问顺序
   */
  peek(key: K): V | undefined {
    return this.cache.get(key);
  }

  set(key: K, value: V): void {
    // 如果 key 已存在，先删除再插入以更新顺序
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.maxSize) {
      // 驱逐最久未使用的（Map 迭代器的第一个元素）
      const oldest = this.cache.keys().next().value;
      if (oldest !== undefined) {
        this.cache.delete(oldest);
      }
    }
    this.cache.set(key, value);
  }

  has(key: K): boolean {
    return this.cache.has(key);
  }

  delete(key: K): boolean {
    return this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  get size(): number {
    return this.cache.size;
  }
}

// ── memoizeWithTTL ──────────────────────────────────────────

type CacheEntry<T> = {
  value: T;
  timestamp: number;
  refreshing: boolean;
};

type MemoizedFunction<Args extends unknown[], Result> = {
  (...args: Args): Result;
  cache: {
    clear: () => void;
  };
};

/**
 * 带 TTL 的同步记忆化（write-through cache pattern）
 *
 * - 缓存新鲜时：直接返回
 * - 缓存过期时：返回旧值，后台刷新
 * - 无缓存时：阻塞计算
 */
export function memoizeWithTTL<Args extends unknown[], Result>(
  f: (...args: Args) => Result,
  cacheLifetimeMs: number = 5 * 60 * 1000,
): MemoizedFunction<Args, Result> {
  const cache = new Map<string, CacheEntry<Result>>();

  const memoized = (...args: Args): Result => {
    const key = JSON.stringify(args);
    const cached = cache.get(key);
    const now = Date.now();

    // 首次调用，计算并缓存
    if (!cached) {
      const value = f(...args);
      cache.set(key, { value, timestamp: now, refreshing: false });
      return value;
    }

    // 过期且未在刷新中：返回旧值 + 后台刷新
    if (now - cached.timestamp > cacheLifetimeMs && !cached.refreshing) {
      cached.refreshing = true;
      Promise.resolve()
        .then(() => {
          const newValue = f(...args);
          if (cache.get(key) === cached) {
            cache.set(key, {
              value: newValue,
              timestamp: Date.now(),
              refreshing: false,
            });
          }
        })
        .catch(() => {
          if (cache.get(key) === cached) {
            cache.delete(key);
          }
        });
      return cached.value;
    }

    return cache.get(key)!.value;
  };

  memoized.cache = { clear: () => cache.clear() };
  return memoized;
}

// ── memoizeWithTTLAsync ─────────────────────────────────────

/**
 * 带 TTL 的异步记忆化
 *
 * 与同步版本相同的 write-through 语义，
 * 额外包含 in-flight 请求去重（防止并发冷缓存导致多次调用）。
 */
export function memoizeWithTTLAsync<Args extends unknown[], Result>(
  f: (...args: Args) => Promise<Result>,
  cacheLifetimeMs: number = 5 * 60 * 1000,
): ((...args: Args) => Promise<Result>) & { cache: { clear: () => void } } {
  const cache = new Map<string, CacheEntry<Result>>();
  const inFlight = new Map<string, Promise<Result>>();

  const memoized = async (...args: Args): Promise<Result> => {
    const key = JSON.stringify(args);
    const cached = cache.get(key);
    const now = Date.now();

    // 首次调用
    if (!cached) {
      const pending = inFlight.get(key);
      if (pending) return pending;

      const promise = f(...args);
      inFlight.set(key, promise);
      try {
        const result = await promise;
        if (inFlight.get(key) === promise) {
          cache.set(key, { value: result, timestamp: now, refreshing: false });
        }
        return result;
      } finally {
        if (inFlight.get(key) === promise) {
          inFlight.delete(key);
        }
      }
    }

    // 过期且未在刷新中
    if (now - cached.timestamp > cacheLifetimeMs && !cached.refreshing) {
      cached.refreshing = true;
      const staleEntry = cached;
      f(...args)
        .then(newValue => {
          if (cache.get(key) === staleEntry) {
            cache.set(key, {
              value: newValue,
              timestamp: Date.now(),
              refreshing: false,
            });
          }
        })
        .catch(() => {
          if (cache.get(key) === staleEntry) {
            cache.delete(key);
          }
        });
      return cached.value;
    }

    return cache.get(key)!.value;
  };

  memoized.cache = {
    clear: () => {
      cache.clear();
      inFlight.clear();
    },
  };

  return memoized as ((...args: Args) => Promise<Result>) & {
    cache: { clear: () => void };
  };
}

// ── memoizeWithLRU ──────────────────────────────────────────

type LRUMemoizedFunction<Args extends unknown[], Result> = {
  (...args: Args): Result;
  cache: {
    clear: () => void;
    size: () => number;
    delete: (key: string) => boolean;
    get: (key: string) => Result | undefined;
    has: (key: string) => boolean;
  };
};

/**
 * 基于 LRU 的函数记忆化
 *
 * 使用自定义 cacheFn 生成缓存 key，通过 LRU 缓存防止无限内存增长。
 */
export function memoizeWithLRU<Args extends unknown[], Result>(
  f: (...args: Args) => Result,
  cacheFn: (...args: Args) => string,
  maxCacheSize: number = 100,
): LRUMemoizedFunction<Args, Result> {
  const cache = new LRUCache<string, Result>(maxCacheSize);

  const memoized = (...args: Args): Result => {
    const key = cacheFn(...args);
    const cached = cache.get(key);
    if (cached !== undefined) {
      return cached;
    }
    const result = f(...args);
    cache.set(key, result);
    return result;
  };

  memoized.cache = {
    clear: () => cache.clear(),
    size: () => cache.size,
    delete: (key: string) => cache.delete(key),
    get: (key: string) => cache.peek(key),
    has: (key: string) => cache.has(key),
  };

  return memoized;
}
