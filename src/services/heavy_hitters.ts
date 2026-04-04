/**
 * HeavyHitters: Space-Saving algorithm for finding frequent elements.
 * Tracks the top-k most frequent elements using a compact counter structure.
 * Uses the Space-Saving algorithm by Metwally et al.
 */
export class HeavyHitters<T extends string | number> {
  private counters: Map<T, number> = new Map();
  private minCounter = 0;
  private readonly capacity: number;

  constructor(capacity: number) {
    if (capacity <= 0) throw new Error('capacity must be positive');
    this.capacity = capacity;
  }

  /** Add an element to the tracker. */
  add(item: T): void {
    if (this.counters.has(item)) {
      this.counters.set(item, this.counters.get(item)! + 1);
    } else if (this.counters.size < this.capacity) {
      this.counters.set(item, 1);
    } else {
      // Replace the minimum counter element
      let minKey: T | undefined;
      let minVal = Infinity;
      for (const [k, v] of this.counters) {
        if (v < minVal) {
          minVal = v;
          minKey = k;
        }
      }
      if (minKey !== undefined) {
        this.counters.delete(minKey);
        this.counters.set(item, minVal + 1);
        this.minCounter = minVal;
      }
    }
  }

  /** Estimate the count of an element. */
  estimate(item: T): number {
    return this.counters.get(item) ?? 0;
  }

  /** Return the top-k elements sorted by estimated frequency descending. */
  topK(k: number): [T, number][] {
    return Array.from(this.counters.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, k);
  }

  /** Merge another HeavyHitters tracker into this one. */
  merge(other: HeavyHitters<T>): void {
    for (const [item, count] of other.counters) {
      this.counters.set(item, (this.counters.get(item) ?? 0) + count);
    }
    // Trim to capacity if needed
    if (this.counters.size > this.capacity) {
      const sorted = Array.from(this.counters.entries()).sort((a, b) => b[1] - a[1]);
      this.counters = new Map(sorted.slice(0, this.capacity));
    }
  }

  /** Return current number of tracked elements. */
  size(): number {
    return this.counters.size;
  }
}
