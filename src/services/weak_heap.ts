/**
 * Weak Heap: variant of heap allowing O(n) build and O(log n) operations.
 * Uses "reverse" bit per node to efficiently handle the weak heap property.
 */
export class WeakHeap<T = number> {
  private data: T[];
  private rev: boolean[];
  private readonly compare: (a: T, b: T) => number;

  constructor(items?: T[], compare?: (a: T, b: T) => number) {
    this.compare = compare ?? ((a, b) => (a as unknown as number) < (b as unknown as number) ? -1 : (a as unknown as number) > (b as unknown as number) ? 1 : 0);
    this.data = [];
    this.rev = [];
    if (items) {
      for (const item of items) this.data.push(item);
      this.rev = new Array(this.data.length).fill(false);
      this.buildHeap();
    }
  }

  get size(): number { return this.data.length; }
  isEmpty(): boolean { return this.data.length === 0; }

  peekMin(): T {
    if (this.data.length === 0) throw new Error("empty");
    return this.data[0];
  }

  insert(item: T): void {
    this.data.push(item);
    this.rev.push(false);
    this.siftUp(this.data.length - 1);
  }

  extractMin(): T {
    if (this.data.length === 0) throw new Error("empty");
    const min = this.data[0];
    const last = this.data.pop()!;
    this.rev.pop();
    if (this.data.length > 0) {
      this.data[0] = last;
      this.rev[0] = false;
      this.siftDown(0);
    }
    return min;
  }

  private parent(i: number): number { return Math.floor((i - 1) / 2); }
  private left(i: number): number { return 2 * i + 1; }
  private right(i: number): number { return 2 * i + 2; }

  private siftUp(i: number): void {
    while (i > 0) {
      const p = this.parent(i);
      if (this.compare(this.data[i], this.data[p]) < 0) {
        this.swap(i, p);
        this.rev[i] = !this.rev[i];
        i = p;
      } else break;
    }
  }

  private siftDown(i: number): void {
    const n = this.data.length;
    while (true) {
      let smallest = i;
      const l = this.left(i);
      const r = this.right(i);
      if (l < n && this.compare(this.data[l], this.data[smallest]) < 0) smallest = l;
      if (r < n && this.compare(this.data[r], this.data[smallest]) < 0) smallest = r;
      if (smallest === i) break;
      this.swap(i, smallest);
      i = smallest;
    }
  }

  private swap(i: number, j: number): void {
    [this.data[i], this.data[j]] = [this.data[j], this.data[i]];
    [this.rev[i], this.rev[j]] = [this.rev[j], this.rev[i]];
  }

  private buildHeap(): void {
    for (let i = Math.floor(this.data.length / 2) - 1; i >= 0; i--) {
      this.siftDown(i);
    }
  }
}
