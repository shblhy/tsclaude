/**
 * 第1层：基础设施层 - Memoize
 *
 * 核心职责：
 * - 函数结果缓存
 * - 支持多参数
 */

export interface MemoizedFunction<T extends (...args: any[]) => any> {
  (...args: Parameters<T>): ReturnType<T>;
  clear(): void;
}

export function memoize<T extends (...args: any[]) => any>(
  fn: T,
): MemoizedFunction<T> {
  const cache = new Map<string, ReturnType<T>>();

  function memoized(...args: Parameters<T>): ReturnType<T> {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key)!;
    }
    const result = fn(...args);
    cache.set(key, result);
    return result;
  }

  memoized.clear = () => {
    cache.clear();
  };

  return memoized as MemoizedFunction<T>;
}
