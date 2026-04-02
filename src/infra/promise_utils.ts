/**
 * 第1层：基础设施层 - PromiseUtils
 *
 * 核心职责：
 * - Promise 工具集
 * - delay: 延迟执行
 * - timeout: 超时控制
 * - retry: 重试机制
 * - parallel: 并行执行
 * - sequence: 顺序执行
 * - race: 竞速执行
 */

export class PromiseUtils {
  static delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  static timeout<T>(promise: Promise<T>, ms: number): Promise<T> {
    return Promise.race([
      promise,
      new Promise<T>((_, reject) =>
        setTimeout(() => reject(new Error('Promise timeout')), ms)
      ),
    ]);
  }

  static async retry<T>(
    fn: () => Promise<T>,
    maxRetries: number,
    delayMs: number
  ): Promise<T> {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await fn();
      } catch (err) {
        if (i === maxRetries - 1) throw err;
        await this.delay(delayMs);
      }
    }
    throw new Error('Max retries exceeded');
  }

  static parallel<T>(promises: Promise<T>[]): Promise<T[]> {
    return Promise.all(promises);
  }

  static async sequence<T>(fns: (() => Promise<T>)[]): Promise<T[]> {
    const results: T[] = [];
    for (const fn of fns) {
      results.push(await fn());
    }
    return results;
  }

  static race<T>(promises: Promise<T>[]): Promise<T> {
    return Promise.race(promises);
  }
}
