// Offline Range Minimum Query using sparse table O(n log n) build, O(1) per query
export class OfflineRMQ {
  private sparse: number[][];
  private log2: number[];
  private n: number;
  private arr: number[];

  constructor(arr: number[]) {
    this.arr = arr;
    this.n = arr.length;
    const LOG = Math.max(1, Math.floor(Math.log2(this.n)) + 1);
    this.sparse = Array.from({ length: LOG }, () => new Array(this.n).fill(0));
    this.log2 = new Array(this.n + 1).fill(0);

    for (let i = 2; i <= this.n; i++) {
      this.log2[i] = this.log2[i >> 1] + 1;
    }

    for (let i = 0; i < this.n; i++) this.sparse[0][i] = arr[i];
    for (let j = 1; j < LOG; j++) {
      for (let i = 0; i + (1 << j) <= this.n; i++) {
        this.sparse[j][i] = Math.min(this.sparse[j - 1][i], this.sparse[j - 1][i + (1 << (j - 1))]);
      }
    }
  }

  private queryOne(l: number, r: number): number {
    if (l > r) return Infinity;
    const k = this.log2[r - l + 1];
    return Math.min(this.sparse[k][l], this.sparse[k][r - (1 << k) + 1]);
  }

  answerAll(queries: number[][]): number[] {
    return queries.map(([l, r]) => this.queryOne(l, r));
  }
}
