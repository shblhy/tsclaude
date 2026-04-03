/**
 * Histogram - 直方图统计
 *
 * 将数值数据分组到预定义的区间（桶）中，
 * 用于分析延迟分布、响应时间等场景。
 */

export interface HistogramBucket {
  lower: number;
  upper: number;
  count: number;
  percentage: number;
}

export class Histogram {
  private readonly boundaries: number[];
  private readonly counts: number[];
  private total: number = 0;
  private overflowCount: number = 0;

  /**
   * @param boundaries 桶的上界列表（升序），如 [10, 50, 100, 500]
   *                   表示桶: (-∞,10], (10,50], (50,100], (100,500], (500,+∞)
   */
  constructor(boundaries: number[]) {
    this.boundaries = [...boundaries].sort((a, b) => a - b);
    this.counts = new Array(this.boundaries.length + 1).fill(0);
  }

  /** 记录一个值 */
  record(value: number): void {
    let idx = this.counts.length - 1; // 默认放最后一个桶（溢出）
    for (let i = 0; i < this.boundaries.length; i++) {
      if (value <= this.boundaries[i]) {
        idx = i;
        break;
      }
    }
    this.counts[idx]++;
    this.total++;
  }

  /** 获取直方图数据 */
  getBuckets(): HistogramBucket[] {
    const buckets: HistogramBucket[] = [];
    for (let i = 0; i < this.counts.length; i++) {
      const lower = i === 0 ? -Infinity : this.boundaries[i - 1];
      const upper = i < this.boundaries.length ? this.boundaries[i] : Infinity;
      buckets.push({
        lower,
        upper,
        count: this.counts[i],
        percentage: this.total > 0 ? (this.counts[i] / this.total) * 100 : 0,
      });
    }
    return buckets;
  }

  /** 获取总记录数 */
  getTotal(): number {
    return this.total;
  }

  /** 获取指定百分位的估算值（线性插值） */
  getPercentile(p: number): number {
    if (this.total === 0) return 0;
    const target = (p / 100) * this.total;
    let cumulative = 0;
    for (let i = 0; i < this.counts.length; i++) {
      cumulative += this.counts[i];
      if (cumulative >= target) {
        return i < this.boundaries.length ? this.boundaries[i] : this.boundaries[this.boundaries.length - 1];
      }
    }
    return this.boundaries[this.boundaries.length - 1];
  }

  /** 清空数据 */
  reset(): void {
    this.counts.fill(0);
    this.total = 0;
    this.overflowCount = 0;
  }
}
