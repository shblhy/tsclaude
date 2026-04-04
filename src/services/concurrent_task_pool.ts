/**
 * ConcurrentTaskPool - 并发任务池
 *
 * 控制并发度执行异步任务列表，保留结果顺序。
 * 适合批量处理场景，避免同时触发过多并发请求。
 */

type Task<T> = () => Promise<T>;

export class ConcurrentTaskPool {
  private concurrency: number;

  constructor(concurrency: number) {
    if (concurrency <= 0) throw new Error('Concurrency must be positive');
    this.concurrency = concurrency;
  }

  /** 并发执行任务列表，返回按原始顺序排列的结果 */
  async run<T>(tasks: Task<T>[]): Promise<T[]> {
    const results: T[] = new Array(tasks.length);
    let index = 0;

    const worker = async (): Promise<void> => {
      while (index < tasks.length) {
        const i = index++;
        results[i] = await tasks[i]();
      }
    };

    const workers = Array.from(
      { length: Math.min(this.concurrency, tasks.length) },
      () => worker(),
    );

    await Promise.all(workers);
    return results;
  }

  /** 获取并发限制数 */
  getConcurrency(): number {
    return this.concurrency;
  }
}
