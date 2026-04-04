/**
 * BucketQueue: O(1) insert and O(maxPriority) extract-min priority queue.
 * Ideal for integer priorities in a bounded range [0, maxPriority).
 */
export class BucketQueue<T> {
  private buckets: T[][];
  private _size = 0;
  private minIndex = 0;

  constructor(private readonly maxPriority: number) {
    this.buckets = Array.from({ length: maxPriority + 1 }, () => []);
  }

  insert(item: T, priority: number): void {
    if (priority < 0 || priority > this.maxPriority) {
      throw new RangeError(`Priority ${priority} out of range [0, ${this.maxPriority}]`);
    }
    this.buckets[priority].push(item);
    this._size++;
    if (priority < this.minIndex) {
      this.minIndex = priority;
    }
  }

  private advanceMin(): void {
    while (this.minIndex <= this.maxPriority && this.buckets[this.minIndex].length === 0) {
      this.minIndex++;
    }
  }

  peekMin(): T | undefined {
    if (this._size === 0) return undefined;
    this.advanceMin();
    if (this.minIndex > this.maxPriority) return undefined;
    return this.buckets[this.minIndex][0];
  }

  extractMin(): T | undefined {
    if (this._size === 0) return undefined;
    this.advanceMin();
    if (this.minIndex > this.maxPriority) return undefined;
    const item = this.buckets[this.minIndex].shift()!;
    this._size--;
    return item;
  }

  size(): number {
    return this._size;
  }
}
