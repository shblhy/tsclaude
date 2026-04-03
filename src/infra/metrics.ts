/**
 * 第1层：基础设施层 - Metrics
 *
 * 核心职责：
 * - 性能指标收集
 * - Counter、Gauge、Histogram
 */

interface HistogramStats {
  count: number;
  sum: number;
  min: number;
  max: number;
  avg: number;
}

export class Metrics {
  private counters = new Map<string, number>();
  private gauges = new Map<string, number>();
  private histograms = new Map<string, number[]>();

  increment(name: string, value: number = 1): void {
    const current = this.counters.get(name) || 0;
    this.counters.set(name, current + value);
  }

  gauge(name: string, value: number): void {
    this.gauges.set(name, value);
  }

  histogram(name: string, value: number): void {
    const values = this.histograms.get(name) || [];
    values.push(value);
    this.histograms.set(name, values);
  }

  getCounter(name: string): number {
    return this.counters.get(name) || 0;
  }

  getGauge(name: string): number | undefined {
    return this.gauges.get(name);
  }

  getHistogram(name: string): HistogramStats {
    const values = this.histograms.get(name) || [];
    const count = values.length;
    const sum = values.reduce((a, b) => a + b, 0);
    const min = count > 0 ? Math.min(...values) : 0;
    const max = count > 0 ? Math.max(...values) : 0;
    const avg = count > 0 ? sum / count : 0;

    return { count, sum, min, max, avg };
  }

  reset(): void {
    this.counters.clear();
    this.gauges.clear();
    this.histograms.clear();
  }

  getAll() {
    return {
      counters: Object.fromEntries(this.counters),
      gauges: Object.fromEntries(this.gauges),
      histograms: Array.from(this.histograms.keys()).reduce((acc, key) => {
        acc[key] = this.getHistogram(key);
        return acc;
      }, {} as Record<string, HistogramStats>)
    };
  }
}
