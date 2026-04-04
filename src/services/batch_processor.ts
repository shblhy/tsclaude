/**
 * BatchProcessor - 批处理器
 *
 * 将大量数据分批处理，支持进度回调和结果收集。
 */

export interface BatchOptions<T, R = void> {
  batchSize: number;
  onProgress?: (completed: number, total: number) => void;
}

export class BatchProcessor<T, R = void> {
  constructor(
    private readonly handler: (items: T[]) => Promise<R extends void ? void : R[]>,
    private readonly options: BatchOptions<T, R>
  ) {}

  /** 批量处理，不收集返回值 */
  async process(items: T[]): Promise<void> {
    if (items.length === 0) return;
    const { batchSize, onProgress } = this.options;
    let completed = 0;
    for (let i = 0; i < items.length; i += batchSize) {
      const batch = items.slice(i, i + batchSize);
      await (this.handler as (items: T[]) => Promise<void>)(batch);
      completed += batch.length;
      onProgress?.(completed, items.length);
    }
  }

  /** 批量处理并收集所有结果 */
  async processWithResults(items: T[]): Promise<R[]> {
    if (items.length === 0) return [];
    const { batchSize, onProgress } = this.options;
    const results: R[] = [];
    let completed = 0;
    for (let i = 0; i < items.length; i += batchSize) {
      const batch = items.slice(i, i + batchSize);
      const batchResults = await (this.handler as (items: T[]) => Promise<R[]>)(batch);
      results.push(...batchResults);
      completed += batch.length;
      onProgress?.(completed, items.length);
    }
    return results;
  }
}
