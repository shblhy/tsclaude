/**
 * RMQSparse - Range Minimum Query with Sparse Table
 * O(n log n) preprocessing, O(1) query time.
 * Classic offline data structure for idempotent range queries.
 */
export class RMQSparse {
  private sparse: number[][];   // sparse[k][i] = index of min in [i, i+2^k-1]
  private arr: number[];
  private log2: number[];
  private n: number;

  constructor(arr: number[]) {
    this.arr = arr;
    this.n = arr.length;
    const k = Math.floor(Math.log2(this.n)) + 1;

    // Precompute floor(log2) for each index
    this.log2 = new Array(this.n + 1).fill(0);
    for (let i = 2; i <= this.n; i++) {
      this.log2[i] = this.log2[i >> 1] + 1;
    }

    // Build sparse table storing indices
    this.sparse = Array.from({ length: k }, () => new Array(this.n).fill(0));
    for (let i = 0; i < this.n; i++) this.sparse[0][i] = i;

    for (let j = 1; j < k; j++) {
      for (let i = 0; i + (1 << j) <= this.n; i++) {
        const left = this.sparse[j - 1][i];
        const right = this.sparse[j - 1][i + (1 << (j - 1))];
        this.sparse[j][i] = arr[left] <= arr[right] ? left : right;
      }
    }
  }

  /** Returns the minimum value in arr[l..r] (inclusive). */
  query(l: number, r: number): number {
    return this.arr[this.queryIndex(l, r)];
  }

  /** Returns the index of the minimum element in arr[l..r] (inclusive). */
  queryIndex(l: number, r: number): number {
    const k = this.log2[r - l + 1];
    const left = this.sparse[k][l];
    const right = this.sparse[k][r - (1 << k) + 1];
    return this.arr[left] <= this.arr[right] ? left : right;
  }
}
