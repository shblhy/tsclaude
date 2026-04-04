/**
 * Count-Min Sketch 概率频率估计数据结构
 * - 空间高效地估计元素出现频率
 * - 只会高估，不会低估（保守性）
 * - 时间复杂度 O(depth) for add/estimate
 */

export class CountMinSketch {
  private table: number[][];
  private depth: number;
  private width: number;
  totalCount = 0;

  constructor(depth: number, width: number) {
    this.depth = depth;
    this.width = width;
    this.table = Array.from({ length: depth }, () => new Array(width).fill(0));
  }

  private hash(s: string, seed: number): number {
    let h = seed * 2654435761;
    for (let i = 0; i < s.length; i++) {
      h = Math.imul(h ^ s.charCodeAt(i), 0x9e3779b9);
    }
    return ((h >>> 0) % this.width);
  }

  add(item: string, count = 1): void {
    for (let d = 0; d < this.depth; d++) {
      this.table[d][this.hash(item, d + 1)] += count;
    }
    this.totalCount += count;
  }

  estimate(item: string): number {
    let min = Infinity;
    for (let d = 0; d < this.depth; d++) {
      min = Math.min(min, this.table[d][this.hash(item, d + 1)]);
    }
    return min === Infinity ? 0 : min;
  }
}
