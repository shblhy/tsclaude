/**
 * StreamingThrottleController
 *
 * 对应 Claude Code 流式渲染的速率控制机制。
 * 防止 LLM 流式输出速度过快导致终端渲染过于频繁，
 * 按最小时间间隔批量交付内容块。
 */

export interface ThrottleOptions {
  /** 最小刷新间隔（毫秒） */
  minIntervalMs: number;
}

export interface ThrottleStats {
  flushCount: number;
  totalCharsDelivered: number;
}

export class StreamingThrottleController {
  private readonly minIntervalMs: number;
  private lastFlushAt = 0;
  private buffer = '';
  private _flushCount = 0;
  private _totalCharsDelivered = 0;

  constructor(options: ThrottleOptions) {
    this.minIntervalMs = options.minIntervalMs;
  }

  /** 判断当前是否可以刷新（首次或已超过最小间隔） */
  shouldFlush(): boolean {
    if (this.lastFlushAt === 0) return true;
    return Date.now() - this.lastFlushAt >= this.minIntervalMs;
  }

  /** 记录本次刷新时间（不含 buffer 操作） */
  recordFlush(): void {
    this.lastFlushAt = Date.now();
  }

  /** 追加内容到缓冲区 */
  addChunk(chunk: string): void {
    this.buffer += chunk;
  }

  /** 当前缓冲内容（不清除） */
  bufferedContent(): string {
    return this.buffer;
  }

  /** 刷新：返回缓冲内容并清空，更新统计与时间戳 */
  flush(): string {
    const content = this.buffer;
    this.buffer = '';
    if (content.length > 0) {
      this._flushCount++;
      this._totalCharsDelivered += content.length;
    }
    this.lastFlushAt = Date.now();
    return content;
  }

  /** 强制刷新（忽略节流间隔） */
  forceFlush(): string {
    return this.flush();
  }

  stats(): ThrottleStats {
    return {
      flushCount: this._flushCount,
      totalCharsDelivered: this._totalCharsDelivered,
    };
  }

  reset(): void {
    this.buffer = '';
    this.lastFlushAt = 0;
    this._flushCount = 0;
    this._totalCharsDelivered = 0;
  }
}
