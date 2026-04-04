interface Interval<T> {
  lo: number;
  hi: number;
  data: T;
}

export class IntervalTreeStabbing<T = string> {
  private intervals: Interval<T>[] = [];

  add(lo: number, hi: number, data: T): void {
    this.intervals.push({ lo, hi, data });
  }

  stab(point: number): T[] {
    return this.intervals
      .filter(i => i.lo <= point && point <= i.hi)
      .map(i => i.data);
  }

  // Range stab: find all intervals that overlap [lo, hi]
  overlaps(lo: number, hi: number): T[] {
    return this.intervals
      .filter(i => i.lo <= hi && lo <= i.hi)
      .map(i => i.data);
  }
}
