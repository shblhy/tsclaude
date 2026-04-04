/**
 * ChunkProcessor - 分块处理器
 *
 * 将连续输入分成固定大小的批次进行处理。
 */
export class ChunkProcessor<T> {
  private buffer: T[] = [];
  private chunkSize: number;
  private flushCallback?: (chunk: T[]) => void;

  constructor(chunkSize: number) {
    this.chunkSize = chunkSize;
  }

  onFlush(callback: (chunk: T[]) => void): void {
    this.flushCallback = callback;
  }

  add(item: T): void {
    this.buffer.push(item);
    if (this.buffer.length >= this.chunkSize) {
      this.emitChunk(this.buffer.splice(0, this.chunkSize));
    }
  }

  flush(): void {
    if (this.buffer.length > 0) {
      this.emitChunk(this.buffer.splice(0));
    }
  }

  pendingCount(): number {
    return this.buffer.length;
  }

  private emitChunk(chunk: T[]): void {
    if (this.flushCallback) {
      this.flushCallback(chunk);
    }
  }
}
