/**
 * RequestDeduplicator - 请求去重器
 *
 * 对相同 key 的并发异步请求，只执行一次工厂函数，
 * 所有等待者共享同一个 Promise 结果（成功或失败）。
 * 请求完成后清除缓存，允许后续重新发起。
 */
export class RequestDeduplicator {
  private pending: Map<string, Promise<unknown>> = new Map();

  /**
   * 对 key 去重执行异步工厂
   * @param key 请求唯一标识
   * @param factory 异步工厂函数，相同 key 并发时只调用一次
   */
  async deduplicate<T>(key: string, factory: () => Promise<T>): Promise<T> {
    if (this.pending.has(key)) {
      return this.pending.get(key) as Promise<T>;
    }

    const promise = factory().finally(() => {
      // 完成后（无论成功失败）清除缓存，允许后续请求
      this.pending.delete(key);
    });

    this.pending.set(key, promise);
    return promise;
  }

  /**
   * 检查指定 key 是否有正在进行的请求
   */
  hasPending(key: string): boolean {
    return this.pending.has(key);
  }
}
