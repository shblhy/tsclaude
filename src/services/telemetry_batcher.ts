/**
 * TelemetryBatcher - 遥测事件批量上报器
 *
 * 对应 Claude Code 的遥测批量收集机制
 * 减少上报频率，按批次发送遥测数据
 *
 * 特性：
 * - 按数量触发：队列达到 maxBatchSize 立即上报
 * - 按时间触发：每隔 flushIntervalMs 检查并上报
 * - 手动 flush：调用 flush() 立即上报剩余事件
 * - stop() 时自动 flush 剩余事件并停止定时器
 */

/** 遥测事件结构 */
export interface TelemetryEvent {
  name: string;
  data: Record<string, unknown>;
  timestamp: number;
}

/** 上报回调类型 */
export type FlushCallback = (events: TelemetryEvent[]) => void;

export interface TelemetryBatcherOptions {
  /** 触发批量上报的最大队列大小 */
  maxBatchSize: number;
  /** 定时上报间隔（毫秒） */
  flushIntervalMs: number;
  /** 上报回调 */
  onFlush: FlushCallback;
}

export class TelemetryBatcher {
  private readonly maxBatchSize: number;
  private readonly flushIntervalMs: number;
  private readonly onFlush: FlushCallback;
  private queue: TelemetryEvent[] = [];
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor(options: TelemetryBatcherOptions) {
    this.maxBatchSize = options.maxBatchSize;
    this.flushIntervalMs = options.flushIntervalMs;
    this.onFlush = options.onFlush;
  }

  /**
   * 启动定时上报
   */
  start(): void {
    if (this.timer !== null) return;
    this.timer = setInterval(() => {
      this.flush();
    }, this.flushIntervalMs);
  }

  /**
   * 停止定时上报，并 flush 剩余事件
   */
  stop(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.flush();
  }

  /**
   * 添加遥测事件
   * 达到 maxBatchSize 时自动触发上报
   */
  add(event: TelemetryEvent): void {
    this.queue.push(event);
    if (this.queue.length >= this.maxBatchSize) {
      this.flush();
    }
  }

  /**
   * 手动上报所有待发事件
   */
  flush(): void {
    if (this.queue.length === 0) return;
    const batch = this.queue.splice(0, this.queue.length);
    this.onFlush(batch);
  }

  /**
   * 获取当前待发事件数量
   */
  pendingCount(): number {
    return this.queue.length;
  }
}
