/**
 * RandomizedQueue: queue where each dequeue/sample returns a uniformly random element.
 * All operations O(1) amortized using array with swap-to-remove.
 * (Analogous to Sedgewick's Randomized Queue from Algorithms, 4th ed.)
 */
export class RandomizedQueue<T> {
  private data: T[] = [];
  private rng: () => number;

  constructor(seed?: number) {
    let s = seed ?? Date.now();
    this.rng = () => {
      s = (s * 1664525 + 1013904223) & 0xffffffff;
      return (s >>> 0) / 0x100000000;
    };
  }

  private randInt(n: number): number {
    return Math.floor(this.rng() * n);
  }

  enqueue(item: T): void {
    this.data.push(item);
  }

  /** Remove and return a uniformly random item. O(1). */
  dequeue(): T | undefined {
    const n = this.data.length;
    if (n === 0) return undefined;
    const idx = this.randInt(n);
    // Swap with last, then pop
    [this.data[idx], this.data[n - 1]] = [this.data[n - 1], this.data[idx]];
    return this.data.pop();
  }

  /** Return (but do not remove) a uniformly random item. O(1). */
  sample(): T | undefined {
    const n = this.data.length;
    if (n === 0) return undefined;
    return this.data[this.randInt(n)];
  }

  size(): number {
    return this.data.length;
  }

  isEmpty(): boolean {
    return this.data.length === 0;
  }

  /** Iterate in a random order (creates a copy). */
  [Symbol.iterator](): Iterator<T> {
    const shuffled = [...this.data];
    // Fisher-Yates shuffle
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    let idx = 0;
    return {
      next(): IteratorResult<T> {
        if (idx < shuffled.length) {
          return { value: shuffled[idx++], done: false };
        }
        return { value: undefined as any, done: true };
      },
    };
  }
}
