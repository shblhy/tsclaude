export class Channel<T> {
  private buffer: T[] = [];
  private waiting: ((value: T) => void)[] = [];
  private closed = false;

  constructor(private capacity = 0) {}

  send(value: T): void {
    if (this.closed) throw new Error('Channel closed');
    if (this.waiting.length > 0) {
      const resolve = this.waiting.shift()!;
      resolve(value);
    } else {
      this.buffer.push(value);
    }
  }

  async receive(): Promise<T> {
    if (this.buffer.length > 0) {
      return Promise.resolve(this.buffer.shift()!);
    }
    if (this.closed) {
      return Promise.reject(new Error('Channel closed'));
    }
    return new Promise<T>((resolve, reject) => {
      if (this.closed) {
        reject(new Error('Channel closed'));
      } else {
        this.waiting.push(resolve);
      }
    });
  }

  close(): void {
    this.closed = true;
    for (const resolve of this.waiting) {
      Promise.reject(new Error('Channel closed'));
    }
    this.waiting = [];
  }

  isClosed(): boolean {
    return this.closed;
  }

  size(): number {
    return this.buffer.length;
  }
}
