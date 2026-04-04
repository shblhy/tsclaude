/**
 * ToolCallBatcher - 工具调用批处理器
 *
 * 将多个工具调用请求收集后批量执行，减少并发请求数量：
 * - 按批大小自动触发执行
 * - 支持手动flush
 * - 统计成功/失败数量
 */

export interface ToolCall {
  tool: string;
  args: Record<string, unknown>;
}

export interface ToolCallResult {
  success: boolean;
  error?: string;
  data?: unknown;
}

export interface BatchStats {
  total: number;
  success: number;
  failed: number;
}

export type BatchHandler = (calls: ToolCall[]) => Promise<ToolCallResult[]>;

export interface BatcherOptions {
  batchSize: number;
  handler?: BatchHandler;
}

export class ToolCallBatcher {
  private queue: ToolCall[] = [];
  private readonly batchSize: number;
  private readonly handler: BatchHandler;
  private _stats: BatchStats = { total: 0, success: 0, failed: 0 };

  constructor(options: BatcherOptions) {
    this.batchSize = options.batchSize;
    this.handler = options.handler ?? (async (calls) => calls.map(() => ({ success: true })));
  }

  get queueSize(): number {
    return this.queue.length;
  }

  get stats(): Readonly<BatchStats> {
    return { ...this._stats };
  }

  enqueue(call: ToolCall): void {
    this.queue.push(call);
    if (this.queue.length >= this.batchSize) {
      // Fire and forget auto-flush
      void this.flush();
    }
  }

  async flush(): Promise<void> {
    if (this.queue.length === 0) return;

    const batch = this.queue.splice(0, this.queue.length);
    const results = await this.handler(batch);

    this._stats.total += batch.length;
    for (const result of results) {
      if (result.success) {
        this._stats.success++;
      } else {
        this._stats.failed++;
      }
    }
  }

  clear(): void {
    this.queue = [];
  }
}
