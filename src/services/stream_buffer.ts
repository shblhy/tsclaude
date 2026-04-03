/**
 * 第3层：服务层 - 流式缓冲器
 *
 * 控制流式输出的缓冲和刷新：
 * - 累积数据到缓冲区
 * - 达到大小阈值自动刷新
 * - 定时刷新
 * - 支持多个监听器
 */

export interface StreamBufferOptions {
  maxSize?: number;
  flushInterval?: number;
}

type FlushListener = (data: string) => void;

export class StreamBuffer {
  private buffer: string[] = [];
  private currentSize = 0;
  private maxSize: number;
  private flushInterval: number | null;
  private timer: NodeJS.Timeout | null = null;
  private listeners: FlushListener[] = [];

  constructor(options: StreamBufferOptions = {}) {
    this.maxSize = options.maxSize ?? 1024;
    this.flushInterval = options.flushInterval ?? null;

    if (this.flushInterval) {
      this.startTimer();
    }
  }

  write(data: string): void {
    this.buffer.push(data);
    this.currentSize += data.length;

    if (this.currentSize >= this.maxSize) {
      this.flush();
    }
  }

  flush(): void {
    if (this.buffer.length === 0) return;

    const data = this.buffer.join('');
    this.buffer = [];
    this.currentSize = 0;

    for (const listener of this.listeners) {
      listener(data);
    }

    if (this.flushInterval) {
      this.resetTimer();
    }
  }

  onFlush(listener: FlushListener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  close(): void {
    this.flush();
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private startTimer(): void {
    if (!this.flushInterval) return;
    this.timer = setInterval(() => {
      this.flush();
    }, this.flushInterval);
  }

  private resetTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
    }
    this.startTimer();
  }
}
