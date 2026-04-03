/**
 * 第3层：业务逻辑层 - OutputBufferFlusher
 *
 * 核心职责：
 * - 积累输出数据到内部缓冲区
 * - 手动或按大小阈值自动刷新缓冲区
 * - 追踪刷新次数和缓冲区大小
 */

export interface OutputBufferFlusherOptions {
  onFlush: (data: string) => void;
  maxBufferSize?: number; // 超过此字节数自动 flush，默认不自动 flush
}

export class OutputBufferFlusher {
  private buffer: string[] = [];
  private readonly onFlush: (data: string) => void;
  private readonly maxBufferSize: number;
  private _flushCount = 0;

  constructor(options: OutputBufferFlusherOptions) {
    this.onFlush = options.onFlush;
    this.maxBufferSize = options.maxBufferSize ?? Infinity;
  }

  /**
   * 追加数据到缓冲区，如果超过 maxBufferSize 则自动刷新
   */
  append(data: string): void {
    this.buffer.push(data);
    if (this.bufferSize() >= this.maxBufferSize) {
      this.flush();
    }
  }

  /**
   * 将缓冲区内容一次性输出，然后清空缓冲区
   */
  flush(): void {
    if (this.buffer.length === 0) return;
    const data = this.buffer.join('');
    this.buffer = [];
    this._flushCount++;
    this.onFlush(data);
  }

  /**
   * 当前缓冲区字符总数
   */
  bufferSize(): number {
    return this.buffer.reduce((sum, s) => sum + s.length, 0);
  }

  /**
   * 累计刷新次数
   */
  flushCount(): number {
    return this._flushCount;
  }

  /**
   * 重置缓冲区和计数器（不触发 flush）
   */
  reset(): void {
    this.buffer = [];
    this._flushCount = 0;
  }
}
