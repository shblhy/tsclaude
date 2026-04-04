/**
 * IntervalMergeTree - 区间合并树
 * - 维护一组不重叠的区间集合
 * - 支持添加、删除区间并自动合并
 */

export class IntervalMergeTree {
  private intervals: [number, number][] = [];

  add(start: number, end: number): void {
    let newStart = start;
    let newEnd = end;
    const merged: [number, number][] = [];
    let inserted = false;

    for (const [s, e] of this.intervals) {
      if (e < newStart) {
        merged.push([s, e]);
      } else if (s > newEnd) {
        if (!inserted) {
          merged.push([newStart, newEnd]);
          inserted = true;
        }
        merged.push([s, e]);
      } else {
        newStart = Math.min(newStart, s);
        newEnd = Math.max(newEnd, e);
      }
    }
    if (!inserted) merged.push([newStart, newEnd]);
    this.intervals = merged;
  }

  remove(start: number, end: number): void {
    const result: [number, number][] = [];
    for (const [s, e] of this.intervals) {
      if (e <= start || s >= end) {
        result.push([s, e]);
      } else {
        if (s < start) result.push([s, start]);
        if (e > end) result.push([end, e]);
      }
    }
    this.intervals = result;
  }

  covers(point: number): boolean {
    for (const [s, e] of this.intervals) {
      if (point >= s && point < e) return true;
    }
    return false;
  }

  totalLength(): number {
    return this.intervals.reduce((sum, [s, e]) => sum + e - s, 0);
  }

  getAll(): [number, number][] {
    return this.intervals.map(([s, e]) => [s, e]);
  }
}
