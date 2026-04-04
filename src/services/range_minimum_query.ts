/**
 * RangeMinimumQuery 范围最小值查询
 * - 使用稀疏表实现O(1)查询
 * - 预处理O(n log n)
 */

export class RangeMinimumQuery {
  private sparse: number[][];
  private log2: number[];
  private n: number;

  constructor(arr: number[]) {
    this.n = arr.length;
    const LOG = Math.floor(Math.log2(this.n)) + 1;
    this.log2 = new Array(this.n + 1).fill(0);
    for (let i = 2; i <= this.n; i++) {
      this.log2[i] = this.log2[i >> 1] + 1;
    }
    this.sparse = Array.from({ length: LOG }, () => new Array(this.n).fill(Infinity));
    for (let i = 0; i < this.n; i++) this.sparse[0][i] = arr[i];
    for (let j = 1; (1 << j) <= this.n; j++) {
      for (let i = 0; i + (1 << j) <= this.n; i++) {
        this.sparse[j][i] = Math.min(this.sparse[j-1][i], this.sparse[j-1][i + (1 << (j-1))]);
      }
    }
  }

  query(l: number, r: number): number {
    const k = this.log2[r - l + 1];
    return Math.min(this.sparse[k][l], this.sparse[k][r - (1 << k) + 1]);
  }
}
