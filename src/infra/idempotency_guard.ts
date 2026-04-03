/**
 * 第1层：基础设施层 - IdempotencyGuard
 *
 * 核心职责：
 * - 幂等性保护
 * - 防止重复执行
 * - 结果缓存
 */

type Entry<T> = {
  result: T;
  timestamp: number;
  promise?: Promise<T>;
};

export class IdempotencyGuard {
  private cache = new Map<string, Entry<any>>();

  constructor(private ttlMs: number = 60000) {}

  async execute<T>(key: string, fn: () => Promise<T>): Promise<T> {
    this.cleanup();

    const existing = this.cache.get(key);
    if (existing) {
      return existing.promise || existing.result;
    }

    const promise = fn();
    this.cache.set(key, { result: undefined, timestamp: Date.now(), promise });

    try {
      const result = await promise;
      this.cache.set(key, { result, timestamp: Date.now() });
      return result;
    } catch (err) {
      this.cache.delete(key);
      throw err;
    }
  }

  private cleanup(): void {
    const cutoff = Date.now() - this.ttlMs;
    for (const [key, entry] of this.cache) {
      if (entry.timestamp < cutoff) {
        this.cache.delete(key);
      }
    }
  }
}
