/**
 * 第1层：基础设施层 - 异步工具集
 *
 * 对应 Claude Code 的 p-map 等第三方库
 *
 * 核心职责：
 * - pMap（并发映射）
 * - pLimit（并发限制）
 * - pAll（并发执行）
 * - pRace（竞速执行）
 */

export interface PMapOptions {
  concurrency?: number;
}

/**
 * 并发映射：对数组元素并发执行异步操作，限制并发数
 */
export async function pMap<T, R>(
  items: T[],
  mapper: (item: T, index: number) => Promise<R>,
  options: PMapOptions = {},
): Promise<R[]> {
  const concurrency = options.concurrency ?? Infinity;
  const results: R[] = new Array(items.length);
  let index = 0;

  async function runNext(): Promise<void> {
    const currentIndex = index++;
    if (currentIndex >= items.length) return;
    results[currentIndex] = await mapper(items[currentIndex], currentIndex);
    await runNext();
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => runNext()));
  return results;
}

/**
 * 并发限制器：返回一个函数，限制同时执行的任务数
 */
export function pLimit(concurrency: number): <T>(fn: () => Promise<T>) => Promise<T> {
  const queue: Array<() => void> = [];
  let running = 0;

  return <T>(fn: () => Promise<T>): Promise<T> => {
    return new Promise<T>((resolve, reject) => {
      const run = async () => {
        running++;
        try {
          const result = await fn();
          resolve(result);
        } catch (error) {
          reject(error);
        } finally {
          running--;
          const next = queue.shift();
          if (next) next();
        }
      };

      if (running < concurrency) {
        void run();
      } else {
        queue.push(run);
      }
    });
  };
}

/**
 * 并发执行所有任务，限制并发数
 */
export async function pAll<T>(
  tasks: Array<() => Promise<T>>,
  options: PMapOptions = {},
): Promise<T[]> {
  return pMap(tasks, task => task(), options);
}

/**
 * 竞速执行：返回最快完成的任务结果
 */
export async function pRace<T>(tasks: Array<() => Promise<T>>): Promise<T> {
  return Promise.race(tasks.map(task => task()));
}
