/**
 * DisjointSparseTable 不相交稀疏表
 * - 用于非可叠加函数（如GCD、最大值）的O(1)区间查询
 * - O(n log n)构建
 */

export class DisjointSparseTable {
  private table: number[][];
  private n: number;
  private LOG: number;
  private combine: (a: number, b: number) => number;

  constructor(arr: number[], combine: (a: number, b: number) => number = Math.max) {
    this.n = arr.length;
    this.combine = combine;
    this.LOG = this.n > 1 ? Math.ceil(Math.log2(this.n)) + 1 : 1;
    this.table = Array.from({ length: this.LOG }, () => new Array(this.n).fill(0));

    // Level 0: identity
    for (let i = 0; i < this.n; i++) this.table[0][i] = arr[i];

    for (let level = 1; level < this.LOG; level++) {
      const len = 1 << level;
      for (let mid = len; mid < this.n; mid += len << 1) {
        this.table[level][mid - 1] = arr[mid - 1];
        for (let i = mid - 2; i >= mid - len; i--) {
          this.table[level][i] = this.combine(arr[i], this.table[level][i + 1]);
        }
        this.table[level][mid] = arr[mid];
        for (let i = mid + 1; i < Math.min(mid + len, this.n); i++) {
          this.table[level][i] = this.combine(this.table[level][i - 1], arr[i]);
        }
      }
    }
  }

  query(l: number, r: number): number {
    if (l === r) return this.table[0][l];
    const level = 31 - Math.clz32(l ^ r);
    return this.combine(this.table[level][l], this.table[level][r]);
  }
}
