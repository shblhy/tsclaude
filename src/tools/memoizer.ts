/**
 * 第4层：工具层 - 函数记忆化工具
 *
 * 对应 Claude Code 的 src/tools/memoizer.ts
 *
 * 功能：
 * - 缓存函数调用结果，避免重复计算
 * - 支持同步和异步函数
 * - 支持自定义 key 函数
 * - 支持清除缓存
 */

const caches = new WeakMap<Function, Map<string, any>>();

export class Memoizer {
  static memoize<T extends (...args: any[]) => any>(fn: T): T {
    const cache = new Map<string, ReturnType<T>>();

    const memoized = ((...args: Parameters<T>) => {
      const key = JSON.stringify(args);
      if (cache.has(key)) return cache.get(key);
      const result = fn(...args);
      cache.set(key, result);
      return result;
    }) as T;

    caches.set(memoized, cache);
    return memoized;
  }

  static memoizeWith<T extends (...args: any[]) => any>(
    fn: T,
    keyFn: (...args: Parameters<T>) => string
  ): T {
    const cache = new Map<string, ReturnType<T>>();

    const memoized = ((...args: Parameters<T>) => {
      const key = keyFn(...args);
      if (cache.has(key)) return cache.get(key);
      const result = fn(...args);
      cache.set(key, result);
      return result;
    }) as T;

    caches.set(memoized, cache);
    return memoized;
  }

  static memoizeAsync<T extends (...args: any[]) => Promise<any>>(fn: T): T {
    const cache = new Map<string, Promise<Awaited<ReturnType<T>>>>();

    const memoized = (async (...args: Parameters<T>) => {
      const key = JSON.stringify(args);
      if (cache.has(key)) return cache.get(key);
      const result = fn(...args);
      cache.set(key, result);
      return result;
    }) as T;

    caches.set(memoized, cache);
    return memoized;
  }

  static clear(fn: Function): void {
    const cache = caches.get(fn);
    if (cache) cache.clear();
  }
}
