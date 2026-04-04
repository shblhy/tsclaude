/**
 * MonotoneQueue: deque-based data structure for sliding window min/max in O(n) total.
 * comparator(a, b) > 0 means a is preferred (kept) over b.
 * For max-queue: comparator = (a, b) => a - b
 * For min-queue: comparator = (a, b) => b - a
 */
export class MonotoneQueue<T> {
  private dq: Array<{ value: T; index: number }> = [];

  constructor(private readonly comparator: (a: T, b: T) => number) {}

  pushBack(value: T, index: number): void {
    // Remove elements from back that are dominated by the new element
    while (this.dq.length > 0 && this.comparator(value, this.dq[this.dq.length - 1].value) >= 0) {
      this.dq.pop();
    }
    this.dq.push({ value, index });
  }

  /** Remove front element if its index is <= expiredIndex */
  popFrontIfIndex(expiredIndex: number): void {
    if (this.dq.length > 0 && this.dq[0].index <= expiredIndex) {
      this.dq.shift();
    }
  }

  front(): T | undefined {
    return this.dq[0]?.value;
  }

  size(): number {
    return this.dq.length;
  }
}
