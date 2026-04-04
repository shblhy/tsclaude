/**
 * DAryHeap: heap with d children per node.
 * d=2 is binary heap, d=4 reduces cache misses for large heaps.
 * compare(a, b) < 0 means a has higher priority (min-heap behavior).
 */
export class DAryHeap<T> {
  private data: T[] = [];

  constructor(
    private readonly d: number,
    private readonly compare: (a: T, b: T) => number
  ) {
    if (d < 2) throw new RangeError('d must be at least 2');
  }

  private parent(i: number): number {
    return Math.floor((i - 1) / this.d);
  }

  private firstChild(i: number): number {
    return this.d * i + 1;
  }

  private siftUp(i: number): void {
    while (i > 0) {
      const p = this.parent(i);
      if (this.compare(this.data[i], this.data[p]) < 0) {
        [this.data[i], this.data[p]] = [this.data[p], this.data[i]];
        i = p;
      } else {
        break;
      }
    }
  }

  private siftDown(i: number): void {
    const n = this.data.length;
    while (true) {
      let best = i;
      const fc = this.firstChild(i);
      for (let c = fc; c < fc + this.d && c < n; c++) {
        if (this.compare(this.data[c], this.data[best]) < 0) {
          best = c;
        }
      }
      if (best === i) break;
      [this.data[i], this.data[best]] = [this.data[best], this.data[i]];
      i = best;
    }
  }

  insert(value: T): void {
    this.data.push(value);
    this.siftUp(this.data.length - 1);
  }

  peek(): T | undefined {
    return this.data[0];
  }

  extractMin(): T | undefined {
    if (this.data.length === 0) return undefined;
    const min = this.data[0];
    const last = this.data.pop()!;
    if (this.data.length > 0) {
      this.data[0] = last;
      this.siftDown(0);
    }
    return min;
  }

  size(): number {
    return this.data.length;
  }
}
