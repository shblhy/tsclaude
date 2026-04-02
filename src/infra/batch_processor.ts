/**
 * 第1层：基础设施层 - 批量处理器
 *
 * 通用批量处理引擎，支持：
 * - 批量大小控制（maxBatchSize）
 * - 字节限制（maxBatchBytes）
 * - 背压控制（maxQueueSize）
 * - 自动刷新（flush）
 * - 错误处理（onError）
 *
 * 参考 claude-code 的 SerialBatchEventUploader，简化为同步批量处理。
 */

export interface BatchProcessorConfig<T> {
  /** 每批最大项数 */
  maxBatchSize: number;
  /** 每批最大字节数（可选） */
  maxBatchBytes?: number;
  /** 队列最大容量（超过时 add 阻塞） */
  maxQueueSize: number;
  /** 批量处理函数 */
  process: (batch: T[]) => Promise<void>;
  /** 错误回调 */
  onError?: (error: Error) => void;
}

export class BatchProcessor<T> {
  private pending: T[] = [];
  private processing = false;
  private closed = false;
  private backpressureResolvers: Array<() => void> = [];
  private flushResolvers: Array<() => void> = [];
  private readonly config: BatchProcessorConfig<T>;

  constructor(config: BatchProcessorConfig<T>) {
    this.config = config;
  }

  /** 待处理项数 */
  get pendingCount(): number {
    return this.pending.length;
  }

  /** 添加项到队列 */
  async add(item: T): Promise<void> {
    if (this.closed) return;

    // 背压控制：队列满时阻塞
    while (this.pending.length >= this.config.maxQueueSize && !this.closed) {
      await new Promise<void>(resolve => {
        this.backpressureResolvers.push(resolve);
      });
    }

    if (this.closed) return;
    this.pending.push(item);

    // 达到批量大小时自动处理
    if (this.pending.length >= this.config.maxBatchSize) {
      void this.processBatch();
    }
  }

  /** 刷新所有待处理项 */
  async flush(): Promise<void> {
    if (this.closed || (this.pending.length === 0 && !this.processing)) {
      return;
    }

    void this.processBatch();

    return new Promise<void>(resolve => {
      this.flushResolvers.push(resolve);
    });
  }

  /** 关闭处理器，丢弃待处理项 */
  close(): void {
    if (this.closed) return;
    this.closed = true;
    this.pending = [];
    this.releaseBackpressure();
    this.resolveFlushes();
  }

  /** 处理一批数据 */
  private async processBatch(): Promise<void> {
    if (this.processing || this.closed || this.pending.length === 0) return;

    this.processing = true;

    try {
      while (this.pending.length > 0 && !this.closed) {
        const batch = this.takeBatch();
        if (batch.length === 0) continue;

        try {
          await this.config.process(batch);
        } catch (err: any) {
          if (this.config.onError) {
            this.config.onError(err instanceof Error ? err : new Error(String(err)));
          }
        }

        this.releaseBackpressure();
      }
    } finally {
      this.processing = false;
      if (this.pending.length === 0) {
        this.resolveFlushes();
      }
    }
  }

  /** 从队列中取出一批数据 */
  private takeBatch(): T[] {
    const maxBatchSize = this.config.maxBatchSize;
    const maxBatchBytes = this.config.maxBatchBytes;

    if (!maxBatchBytes) {
      // 只按数量限制
      return this.pending.splice(0, maxBatchSize);
    }

    // 按字节限制
    let count = 0;
    let bytes = 0;

    for (let i = 0; i < Math.min(maxBatchSize, this.pending.length); i++) {
      let itemBytes: number;
      try {
        itemBytes = JSON.stringify(this.pending[i]).length;
      } catch {
        // 序列化失败，跳过该项
        this.pending.splice(i, 1);
        i--;
        continue;
      }

      // 第一项总是加入，后续项检查字节限制
      if (count > 0 && bytes + itemBytes > maxBatchBytes) break;
      bytes += itemBytes;
      count++;
    }

    return this.pending.splice(0, count);
  }

  private releaseBackpressure(): void {
    const resolvers = this.backpressureResolvers.splice(0);
    for (const resolve of resolvers) resolve();
  }

  private resolveFlushes(): void {
    const resolvers = this.flushResolvers.splice(0);
    for (const resolve of resolvers) resolve();
  }
}
