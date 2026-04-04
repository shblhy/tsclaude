/**
 * TwoQueueCache 2Q缓存
 * - 使用In(FIFO)和Out(FIFO)及Main(LRU)三个队列
 * - 防止一次性大量扫描污染热数据
 */

export class TwoQueueCache<K, V> {
  private inQueue: K[] = [];
  private outQueue: K[] = [];
  private main: Map<K, V> = new Map();
  private inData: Map<K, V> = new Map();
  private inCapacity: number;
  private outCapacity: number;

  constructor(private capacity: number) {
    this.inCapacity = Math.max(1, Math.floor(capacity * 0.25));
    this.outCapacity = Math.max(1, Math.floor(capacity * 0.5));
  }

  get(key: K): V | undefined {
    if (this.main.has(key)) return this.main.get(key);
    return this.inData.get(key);
  }

  set(key: K, value: V): void {
    if (this.main.has(key)) {
      this.main.set(key, value);
      return;
    }
    if (this.inData.has(key)) {
      this.inData.set(key, value);
      return;
    }
    // Check if previously seen in outQueue
    const outIdx = this.outQueue.indexOf(key);
    if (outIdx !== -1) {
      this.outQueue.splice(outIdx, 1);
      this.main.set(key, value);
      return;
    }
    // New entry goes to in-queue
    this.inData.set(key, value);
    this.inQueue.push(key);
    if (this.inQueue.length > this.inCapacity) {
      const evicted = this.inQueue.shift()!;
      this.inData.delete(evicted);
      this.outQueue.push(evicted);
      if (this.outQueue.length > this.outCapacity) {
        this.outQueue.shift();
      }
    }
  }

  get size(): number {
    return this.main.size + this.inData.size;
  }

  has(key: K): boolean {
    return this.main.has(key) || this.inData.has(key);
  }
}
