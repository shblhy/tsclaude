export interface CompressionStats {
  eventCount: number;
  totalOriginal: number;
  totalCompressed: number;
  overallRatio: number;
}

export class ContextCompressionRatioCalculator {
  private events: Array<{ original: number; compressed: number }> = [];

  calculateRatio(originalSize: number, compressedSize: number): number {
    if (originalSize === 0) return 0;
    return compressedSize / originalSize;
  }

  calculateSavingsPercent(originalSize: number, compressedSize: number): number {
    if (originalSize === 0) return 0;
    return ((originalSize - compressedSize) / originalSize) * 100;
  }

  isEffective(originalSize: number, compressedSize: number, threshold = 0.2): boolean {
    const savings = this.calculateSavingsPercent(originalSize, compressedSize) / 100;
    return savings > threshold;
  }

  recordCompression(originalSize: number, compressedSize: number): void {
    this.events.push({ original: originalSize, compressed: compressedSize });
  }

  getStats(): CompressionStats {
    if (this.events.length === 0) {
      return { eventCount: 0, totalOriginal: 0, totalCompressed: 0, overallRatio: 0 };
    }
    let totalOriginal = 0;
    let totalCompressed = 0;
    for (const e of this.events) {
      totalOriginal += e.original;
      totalCompressed += e.compressed;
    }
    return {
      eventCount: this.events.length,
      totalOriginal,
      totalCompressed,
      overallRatio: this.calculateRatio(totalOriginal, totalCompressed),
    };
  }

  formatRatio(ratio: number): string {
    return `${(ratio * 100).toFixed(1)}%`;
  }

  reset(): void {
    this.events = [];
  }
}
