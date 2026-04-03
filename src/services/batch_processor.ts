/**
 * 第3层：业务逻辑层 - 批处理器
 *
 * 核心职责：
 * - 批量收集数据
 * - 按大小或时间触发处理
 * - 错误处理
 */

export interface BatchProcessorOptions<T> {
  maxSize: number;
  maxWait?: number;
  process: (items: T[]) => Promise<void>;
  onError?: (error: Error) => void;
}

export class BatchProcessor<T> {
  private batch: T[] = [];
  private timer: NodeJS.Timeout | undefined;
  private options: BatchProcessorOptions<T>;

  constructor(options: BatchProcessorOptions<T>) {
    this.options = options;
  }

  add(item: T): void {
    this.batch.push(item);

    if (this.batch.length >= this.options.maxSize) {
      this.processBatch();
    } else if (this.options.maxWait && !this.timer) {
      this.timer = setTimeout(() => {
        this.processBatch();
      }, this.options.maxWait);
    }
  }

  async flush(): Promise<void> {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = undefined;
    }

    if (this.batch.length > 0) {
      await this.processBatch();
    }
  }

  private async processBatch(): Promise<void> {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = undefined;
    }

    if (this.batch.length === 0) return;

    const items = this.batch.splice(0);

    try {
      await this.options.process(items);
    } catch (error) {
      if (this.options.onError) {
        this.options.onError(error instanceof Error ? error : new Error(String(error)));
      }
    }
  }

  get size(): number {
    return this.batch.length;
  }
}
