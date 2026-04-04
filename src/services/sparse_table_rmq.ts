/**
 * SparseTableRMQ 稀疏表区间最小值（带索引）
 * - 返回区间最小值及其索引
 * - O(n log n)构建，O(1)查询
 */

export class SparseTableRMQ {
  private sparse: number[][];
  private idxSparse: number[][];
  private log2: number[];
  private n: number;

  constructor(arr: number[]) {
    this.n = arr.length;
    const LOG = this.n > 0 ? Math.floor(Math.log2(this.n)) + 1 : 1;
    this.log2 = new Array(this.n + 1).fill(0);
    for (let i = 2; i <= this.n; i++) this.log2[i] = this.log2[i >> 1] + 1;
    this.sparse = Array.from({ length: LOG }, () => new Array(this.n).fill(Infinity));
    this.idxSparse = Array.from({ length: LOG }, () => new Array(this.n).fill(0));
    for (let i = 0; i < this.n; i++) { this.sparse[0][i] = arr[i]; this.idxSparse[0][i] = i; }
    for (let j = 1; (1 << j) <= this.n; j++) {
      for (let i = 0; i + (1 << j) <= this.n; i++) {
        if (this.sparse[j-1][i] <= this.sparse[j-1][i + (1 << (j-1))]) {
          this.sparse[j][i] = this.sparse[j-1][i];
          this.idxSparse[j][i] = this.idxSparse[j-1][i];
        } else {
          this.sparse[j][i] = this.sparse[j-1][i + (1 << (j-1))];
          this.idxSparse[j][i] = this.idxSparse[j-1][i + (1 << (j-1))];
        }
      }
    }
  }

  queryMin(l: number, r: number): number {
    const k = this.log2[r - l + 1];
    return Math.min(this.sparse[k][l], this.sparse[k][r - (1 << k) + 1]);
  }

  queryMinIdx(l: number, r: number): number {
    const k = this.log2[r - l + 1];
    const a = this.sparse[k][l], b = this.sparse[k][r - (1 << k) + 1];
    return a <= b ? this.idxSparse[k][l] : this.idxSparse[k][r - (1 << k) + 1];
  }
}
