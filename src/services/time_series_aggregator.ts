/**
 * TimeSeriesAggregator - 时间序列聚合器
 *
 * 对时间序列数据进行聚合统计（sum/avg/min/max/count）。
 * 支持按时间区间分桶，适用于指标监控场景。
 */

export type AggregateFunc = 'sum' | 'avg' | 'min' | 'max' | 'count';

export interface DataPoint {
  timestamp: number;
  value: number;
}

export interface AggregatedBucket {
  bucketStart: number;
  bucketEnd: number;
  count: number;
  sum: number;
  min: number;
  max: number;
  avg: number;
}

export class TimeSeriesAggregator {
  private points: DataPoint[] = [];

  /** 添加数据点 */
  add(point: DataPoint): void {
    this.points.push(point);
  }

  /** 批量添加数据点 */
  addAll(points: DataPoint[]): void {
    this.points.push(...points);
  }

  /** 按固定时间桶聚合 */
  aggregate(bucketMs: number): AggregatedBucket[] {
    if (this.points.length === 0) return [];

    const sorted = [...this.points].sort((a, b) => a.timestamp - b.timestamp);
    const first = sorted[0].timestamp;
    const buckets = new Map<number, number[]>();

    for (const { timestamp, value } of sorted) {
      const key = Math.floor((timestamp - first) / bucketMs) * bucketMs + first;
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key)!.push(value);
    }

    return Array.from(buckets.entries())
      .sort(([a], [b]) => a - b)
      .map(([start, values]) => {
        const sum = values.reduce((a, b) => a + b, 0);
        return {
          bucketStart: start,
          bucketEnd: start + bucketMs,
          count: values.length,
          sum,
          min: Math.min(...values),
          max: Math.max(...values),
          avg: sum / values.length,
        };
      });
  }

  /** 获取整体统计 */
  summary(): { count: number; sum: number; min: number; max: number; avg: number } | null {
    if (this.points.length === 0) return null;
    const values = this.points.map(p => p.value);
    const sum = values.reduce((a, b) => a + b, 0);
    return {
      count: values.length,
      sum,
      min: Math.min(...values),
      max: Math.max(...values),
      avg: sum / values.length,
    };
  }

  /** 清空数据 */
  clear(): void {
    this.points = [];
  }

  /** 获取数据点数量 */
  getSize(): number {
    return this.points.length;
  }
}
