export class Statistics {
  static mean(data: number[]): number {
    return data.reduce((sum, val) => sum + val, 0) / data.length;
  }

  static median(data: number[]): number {
    const sorted = [...data].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  }

  static variance(data: number[]): number {
    const avg = this.mean(data);
    return data.reduce((sum, val) => sum + (val - avg) ** 2, 0) / data.length;
  }

  static standardDeviation(data: number[]): number {
    return Math.sqrt(this.variance(data));
  }
}
