/**
 * CircularBuffer - 循环缓冲区
 *
 * 固定容量的环形缓冲区，当满时自动覆盖最老的数据。
 * 适用于日志滑动窗口、最近N条消息等场景。
 */
export class CircularBuffer<T> {
  private buffer: T[];
  private head: number = 0;
  private count: number = 0;
  private cap: number;

  constructor(capacity: number) {
    this.cap = capacity;
    this.buffer = new Array(capacity);
  }

  push(item: T): void {
    const idx = (this.head + this.count) % this.cap;
    this.buffer[idx] = item;
    if (this.count < this.cap) {
      this.count++;
    } else {
      this.head = (this.head + 1) % this.cap;
    }
  }

  toArray(): T[] {
    const result: T[] = [];
    for (let i = 0; i < this.count; i++) {
      result.push(this.buffer[(this.head + i) % this.cap]);
    }
    return result;
  }

  size(): number { return this.count; }
  capacity(): number { return this.cap; }
  isEmpty(): boolean { return this.count === 0; }
  isFull(): boolean { return this.count === this.cap; }

  clear(): void {
    this.count = 0;
    this.head = 0;
  }
}
