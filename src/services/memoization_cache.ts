/**
 * MemoizationCache
 *
 * 对应 Claude Code 计算结果缓存能力的记忆化实现。
 * 提供同步和异步函数的透明缓存，支持多参数 key 和缓存清除。
 */

type AnyFn = (...args: any[]) => any;

interface MemoizedFn<T extends AnyFn> {
  (...args: Parameters<T>): ReturnType<T>;
  cache: Map<string, ReturnType<T>>;
  clearCache(): void;
}

/** 同步函数记忆化 */
export function memoize<T extends AnyFn>(fn: T): MemoizedFn<T> {
  const cache = new Map<string, ReturnType<T>>();

  const memoized = (...args: Parameters<T>): ReturnType<T> => {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key)!;
    const result = fn(...args) as ReturnType<T>;
    cache.set(key, result);
    return result;
  };

  memoized.cache = cache;
  memoized.clearCache = () => cache.clear();

  return memoized as MemoizedFn<T>;
}

type AsyncFn<Args extends any[], R> = (...args: Args) => Promise<R>;

interface MemoizedAsyncFn<Args extends any[], R> {
  (...args: Args): Promise<R>;
  cache: Map<string, Promise<R>>;
  clearCache(): void;
}

/** 异步函数记忆化（并发相同参数只执行一次） */
export function memoizeAsync<Args extends any[], R>(
  fn: AsyncFn<Args, R>,
): MemoizedAsyncFn<Args, R> {
  const cache = new Map<string, Promise<R>>();

  const memoized = (...args: Args): Promise<R> => {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key)!;
    const promise = fn(...args);
    cache.set(key, promise);
    return promise;
  };

  memoized.cache = cache;
  memoized.clearCache = () => cache.clear();

  return memoized;
}
