/**
 * IntervalTree - 区间树
 *
 * 存储和查询区间（ranges）的数据结构。
 * 支持查询与给定点或区间重叠的所有区间，
 * 适用于日历事件查询、代码区间分析等场景。
 */

export interface Interval {
  start: number;
  end: number;
  data?: unknown;
}

export class IntervalTree {
  private intervals: Interval[] = [];

  /** 添加区间 */
  add(interval: Interval): void {
    if (interval.start > interval.end) {
      throw new Error('Interval start must be <= end');
    }
    this.intervals.push({ ...interval });
  }

  /** 删除区间（按引用匹配 start 和 end） */
  remove(start: number, end: number): boolean {
    const idx = this.intervals.findIndex(i => i.start === start && i.end === end);
    if (idx < 0) return false;
    this.intervals.splice(idx, 1);
    return true;
  }

  /** 查询与点 point 重叠的所有区间 */
  queryPoint(point: number): Interval[] {
    return this.intervals.filter(i => i.start <= point && point <= i.end);
  }

  /** 查询与区间 [start, end] 重叠的所有区间 */
  queryInterval(start: number, end: number): Interval[] {
    return this.intervals.filter(i => i.start <= end && i.end >= start);
  }

  /** 检查区间 [start, end] 是否与任何已存储区间重叠 */
  hasOverlap(start: number, end: number): boolean {
    return this.intervals.some(i => i.start <= end && i.end >= start);
  }

  /** 获取存储的区间数量 */
  get size(): number {
    return this.intervals.length;
  }

  /** 清空 */
  clear(): void {
    this.intervals = [];
  }

  /** 获取所有区间（按 start 排序） */
  all(): Interval[] {
    return [...this.intervals].sort((a, b) => a.start - b.start);
  }
}
