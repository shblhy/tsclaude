/**
 * memoizeAsync - 异步函数记忆化
 *
 * 对异步函数进行记忆化缓存，相同参数直接返回缓存结果。
 * 支持并发去重（同一 key 的并发调用只执行一次）和缓存清除。
 */

type AnyAsyncFn = (...args: never[]) => Promise<unknown>;

type MemoizedFn<F extends AnyAsyncFn> = F & { clearCache: () => void };

export function memoizeAsync<F extends AnyAsyncFn>(
  fn: F,
  keyResolver?: (...args: Parameters<F>) => string,
): MemoizedFn<F> {
  const cache = new Map<string, Promise<ReturnType<F>>>();

  const getKey = keyResolver
    ? keyResolver
    : (...args: Parameters<F>) => JSON.stringify(args);

  const memoized = ((...args: Parameters<F>): Promise<ReturnType<F>> => {
    const key = getKey(...args);
    if (cache.has(key)) {
      return cache.get(key)!;
    }
    const promise = (fn(...args) as Promise<ReturnType<F>>).then(
      (result) => {
        // Keep successful result in cache
        return result;
      },
      (err) => {
        // Remove failed promises so they can be retried
        cache.delete(key);
        throw err;
      },
    );
    cache.set(key, promise);
    return promise;
  }) as MemoizedFn<F>;

  memoized.clearCache = () => cache.clear();

  return memoized;
}
