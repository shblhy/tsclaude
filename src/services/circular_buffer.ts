/**
 * CircularBuffer - 循环缓冲区
 *
 * 固定容量的环形缓冲区，满时覆盖最旧数据。
 */
export class CircularBuffer<T> {
  private buffer: (T | undefined)[];
  private readIndex = 0;
  private writeIndex = 0;
  private length = 0;
  private capacity: number;

  constructor(capacity: number) {
    this.capacity = capacity;
    this.buffer = new Array(capacity).fill(undefined);
  }

  write(value: T): void {
    this.buffer[this.writeIndex] = value;
    if (this.length === this.capacity) {
      this.readIndex = (this.readIndex + 1) % this.capacity;
    } else {
      this.length++;
    }
    this.writeIndex = (this.writeIndex + 1) % this.capacity;
  }

  read(): T | undefined {
    if (this.length === 0) return undefined;
    const value = this.buffer[this.readIndex];
    this.buffer[this.readIndex] = undefined;
    this.readIndex = (this.readIndex + 1) % this.capacity;
    this.length--;
    return value;
  }

  peek(): T | undefined {
    if (this.length === 0) return undefined;
    return this.buffer[this.readIndex];
  }

  size(): number {
    return this.length;
  }

  isFull(): boolean {
    return this.length === this.capacity;
  }

  isEmpty(): boolean {
    return this.length === 0;
  }

  toArray(): T[] {
    const result: T[] = [];
    for (let i = 0; i < this.length; i++) {
      result.push(this.buffer[(this.readIndex + i) % this.capacity] as T);
    }
    return result;
  }
}
