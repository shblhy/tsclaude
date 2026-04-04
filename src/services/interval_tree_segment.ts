/** Interval Tree using augmented BST (center-point approach) for stabbing and range queries */

interface Interval<T> {
  lo: number;
  hi: number;
  data: T;
}

interface ITNode<T> {
  center: number;
  byLo: Interval<T>[];  // sorted by lo
  byHi: Interval<T>[];  // sorted by hi descending
  left: ITNode<T> | null;
  right: ITNode<T> | null;
}

export class IntervalTreeSegment<T> {
  private root: ITNode<T> | null = null;
  private intervals: Interval<T>[] = [];

  insert(lo: number, hi: number, data: T): void {
    this.intervals.push({ lo, hi, data });
    this.root = this.build(this.intervals);
  }

  private build(intervals: Interval<T>[]): ITNode<T> | null {
    if (intervals.length === 0) return null;
    const endpoints = intervals.flatMap(i => [i.lo, i.hi]);
    const center = endpoints.reduce((a, b) => a + b, 0) / endpoints.length;

    const left: Interval<T>[] = [];
    const right: Interval<T>[] = [];
    const mid: Interval<T>[] = [];

    for (const iv of intervals) {
      if (iv.hi < center) left.push(iv);
      else if (iv.lo > center) right.push(iv);
      else mid.push(iv);
    }

    const byLo = mid.slice().sort((a, b) => a.lo - b.lo);
    const byHi = mid.slice().sort((a, b) => b.hi - a.hi);

    return {
      center,
      byLo,
      byHi,
      left: this.build(left),
      right: this.build(right),
    };
  }

  queryPoint(point: number): T[] {
    const result: T[] = [];
    this.searchPoint(this.root, point, result);
    return result;
  }

  private searchPoint(node: ITNode<T> | null, point: number, result: T[]): void {
    if (!node) return;
    if (point < node.center) {
      for (const iv of node.byLo) {
        if (iv.lo > point) break;
        result.push(iv.data);
      }
      this.searchPoint(node.left, point, result);
    } else {
      for (const iv of node.byHi) {
        if (iv.hi < point) break;
        result.push(iv.data);
      }
      this.searchPoint(node.right, point, result);
    }
  }

  queryRange(lo: number, hi: number): T[] {
    const result: T[] = [];
    this.searchRange(this.root, lo, hi, result);
    return result;
  }

  private searchRange(node: ITNode<T> | null, lo: number, hi: number, result: T[]): void {
    if (!node) return;
    // Add intervals from this node that overlap [lo, hi]
    for (const iv of node.byLo) {
      if (iv.lo > hi) break;
      if (iv.hi >= lo) result.push(iv.data);
    }
    this.searchRange(node.left, lo, hi, result);
    this.searchRange(node.right, lo, hi, result);
  }
}
