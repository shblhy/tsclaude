/**
 * IntervalUnion: Maintains a sorted set of disjoint intervals.
 * Supports add, remove, contains, and totalLength queries efficiently.
 */
export class IntervalUnion {
  private intervals: [number, number][] = [];

  /** Add the interval [lo, hi] to the union. */
  add(lo: number, hi: number): void {
    if (lo > hi) return;
    const merged: [number, number][] = [];
    let newLo = lo;
    let newHi = hi;
    let inserted = false;

    for (const [a, b] of this.intervals) {
      if (b < newLo) {
        merged.push([a, b]);
      } else if (a > newHi) {
        if (!inserted) {
          merged.push([newLo, newHi]);
          inserted = true;
        }
        merged.push([a, b]);
      } else {
        newLo = Math.min(newLo, a);
        newHi = Math.max(newHi, b);
      }
    }
    if (!inserted) merged.push([newLo, newHi]);
    this.intervals = merged;
  }

  /** Remove the interval [lo, hi] from the union. */
  remove(lo: number, hi: number): void {
    if (lo >= hi) return;
    const result: [number, number][] = [];
    for (const [a, b] of this.intervals) {
      if (b <= lo || a >= hi) {
        result.push([a, b]);
      } else {
        if (a < lo) result.push([a, lo]);
        if (b > hi) result.push([hi, b]);
      }
    }
    this.intervals = result;
  }

  /** Check if a point is covered by any interval. */
  contains(point: number): boolean {
    let lo = 0, hi = this.intervals.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const [a, b] = this.intervals[mid];
      if (point >= a && point <= b) return true;
      if (point < a) hi = mid - 1;
      else lo = mid + 1;
    }
    return false;
  }

  /** Return a copy of all intervals in sorted order. */
  getIntervals(): [number, number][] {
    return this.intervals.map(iv => [iv[0], iv[1]]);
  }

  /** Total length covered by all intervals. */
  totalLength(): number {
    return this.intervals.reduce((sum, [a, b]) => sum + (b - a), 0);
  }

  /** Number of disjoint intervals. */
  count(): number {
    return this.intervals.length;
  }
}
