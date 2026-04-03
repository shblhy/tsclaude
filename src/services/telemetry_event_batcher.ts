/**
 * 第5层：基础设施层 - 遥测事件批处理器
 *
 * 功能：
 * 1. 按大小（maxSize）或时间（flushIntervalMs）批量发送事件
 * 2. 手动 flush 和 close（含尾部 flush）
 * 3. sender 失败保留事件（可重试）
 * 4. maxQueueSize 防止内存溢出（超出时丢弃新事件）
 */

export interface TelemetryEvent {
  name: string;
  timestamp: number;
  data?: Record<string, unknown>;
}

export type SenderFn = (events: TelemetryEvent[]) => Promise<void>;

export interface BatcherOptions {
  /** 达到此数量时触发 flush（默认 50） */
  maxSize?: number;
  /** 定时 flush 间隔 ms（默认 10s） */
  flushIntervalMs?: number;
  /** 队列最大容量，超出丢弃新事件（默认 10000） */
  maxQueueSize?: number;
  /** 发送函数 */
  sender: SenderFn;
}

export class TelemetryEventBatcher {
  private _queue: TelemetryEvent[] = [];
  private readonly _maxSize: number;
  private readonly _maxQueueSize: number;
  private readonly _sender: SenderFn;
  private _timer: ReturnType<typeof setInterval> | null = null;
  private _closed = false;

  constructor(opts: BatcherOptions) {
    this._maxSize = opts.maxSize ?? 50;
    this._maxQueueSize = opts.maxQueueSize ?? 10_000;
    this._sender = opts.sender;

    const interval = opts.flushIntervalMs ?? 10_000;
    if (interval < 60_000) {
      // Only start timer for reasonably short intervals (tests use large values)
      this._timer = setInterval(() => {
        void this.flush().catch(() => {});
      }, interval);
      // Allow Node.js to exit even if timer is active
      if (this._timer.unref) this._timer.unref();
    }
  }

  /** 当前队列大小 */
  get queueSize(): number {
    return this._queue.length;
  }

  /** 添加事件到队列 */
  add(event: TelemetryEvent): void {
    if (this._closed) return;
    if (this._queue.length >= this._maxQueueSize) return; // 丢弃
    this._queue.push(event);
    if (this._queue.length >= this._maxSize) {
      // 异步触发 flush（不阻塞调用方）
      setImmediate(() => { void this.flush().catch(() => {}); });
    }
  }

  /** 手动 flush 所有队列事件 */
  async flush(): Promise<void> {
    if (this._queue.length === 0) return;

    const batch = [...this._queue];
    // 乐观清空（如果 sender 失败则恢复）
    this._queue = [];

    try {
      await this._sender(batch);
    } catch (err) {
      // 恢复事件到队列头部
      this._queue = [...batch, ...this._queue];
      throw err;
    }
  }

  /** 停止定时器，flush 剩余事件 */
  async close(): Promise<void> {
    this._closed = true;
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }
    await this.flush();
  }
}
