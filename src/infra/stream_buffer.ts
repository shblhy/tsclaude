/**
 * 第1层：基础设施层 - StreamBuffer
 *
 * 核心职责：
 * - 异步流缓冲区
 * - 支持 write/read/end
 */

export class StreamBuffer<T = string> {
  private buffer: T[] = [];
  private waiting: Array<(value: T | null) => void> = [];
  private ended = false;

  write(chunk: T): void {
    if (this.ended) {
      throw new Error('Cannot write to ended stream');
    }

    const next = this.waiting.shift();
    if (next) {
      next(chunk);
    } else {
      this.buffer.push(chunk);
    }
  }

  async read(): Promise<T | null> {
    if (this.buffer.length > 0) {
      return this.buffer.shift()!;
    }

    if (this.ended) {
      return null;
    }

    return new Promise<T | null>(resolve => {
      this.waiting.push(resolve);
    });
  }

  end(finalChunk?: T): void {
    if (finalChunk !== undefined) {
      this.write(finalChunk);
    }

    this.ended = true;

    for (const resolve of this.waiting) {
      resolve(null);
    }
    this.waiting = [];
  }
}
