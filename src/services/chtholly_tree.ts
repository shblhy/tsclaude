/**
 * Chtholly Tree (ODT - Old Driver Tree) - interval set data structure
 * for range assignment operations. Named after a character in a competitive
 * programming problem (CF896C).
 *
 * Maintains a set of non-overlapping intervals with values.
 * Efficient when the "assign" operation is frequent (collapses intervals).
 *
 * Operations:
 * - assign(l, r, val): O(n log n) worst case, amortized O(log n) with random data
 * - add(l, r, delta): O(k log n) where k = number of intervals in range
 * - get(pos): O(log n)
 * - enumerate(l, r): O(k log n) where k = number of intervals
 */

interface Interval<T> {
  l: number;
  r: number;
  val: T;
}

export class ChthollyTree<T> {
  private intervals: Interval<T>[];

  constructor(lo: number, hi: number, initVal: T) {
    this.intervals = [{ l: lo, r: hi, val: initVal }];
  }

  /** Get value at position pos */
  get(pos: number): T {
    const idx = this._find(pos);
    return this.intervals[idx].val;
  }

  /**
   * Assign value val to range [l, r].
   * Splits and merges intervals as needed.
   */
  assign(l: number, r: number, val: T): void {
    this._split(r + 1);
    this._split(l);
    // Remove all intervals in [l, r]
    const lo = this._lowerBound(l);
    const hi = this._lowerBound(r + 1);
    this.intervals.splice(lo, hi - lo, { l, r, val });
  }

  /**
   * Add delta to all values in range [l, r].
   * Only works when T supports addition (caller must handle type).
   */
  add(l: number, r: number, delta: T): void {
    this._split(r + 1);
    this._split(l);
    const lo = this._lowerBound(l);
    const hi = this._lowerBound(r + 1);
    for (let i = lo; i < hi; i++) {
      (this.intervals[i] as Interval<number>).val =
        ((this.intervals[i].val as unknown as number) +
          (delta as unknown as number)) as unknown as T;
    }
  }

  /**
   * Enumerate all intervals that overlap with [l, r].
   * Returns array of interval objects.
   */
  enumerate(l: number, r: number): Array<{ l: number; r: number; val: T }> {
    this._split(r + 1);
    this._split(l);
    const lo = this._lowerBound(l);
    const hi = this._lowerBound(r + 1);
    return this.intervals.slice(lo, hi).map((iv) => ({
      l: iv.l,
      r: iv.r,
      val: iv.val,
    }));
  }

  /** Find index of interval containing pos */
  private _find(pos: number): number {
    let lo = 0,
      hi = this.intervals.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (this.intervals[mid].l <= pos) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  }

  /** First index with interval.l >= key */
  private _lowerBound(key: number): number {
    let lo = 0,
      hi = this.intervals.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.intervals[mid].l < key) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  /**
   * Split the interval containing pos into two: [..., pos-1] and [pos, ...].
   * No-op if pos is already an interval start.
   */
  private _split(pos: number): void {
    const idx = this._find(pos);
    if (idx >= this.intervals.length) return;
    const iv = this.intervals[idx];
    if (iv.l === pos || iv.r < pos) return;
    // Split iv into [iv.l, pos-1] and [pos, iv.r]
    this.intervals.splice(
      idx,
      1,
      { l: iv.l, r: pos - 1, val: iv.val },
      { l: pos, r: iv.r, val: iv.val }
    );
  }
}
