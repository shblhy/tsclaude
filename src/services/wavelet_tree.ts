/**
 * WaveletTree 小波树
 * - 支持区间第k小值查询
 * - O(n log n)构建，O(log n)查询
 */

export class WaveletTree {
  private lo: number;
  private hi: number;
  private left?: WaveletTree;
  private right?: WaveletTree;
  private b: number[]; // prefix count going left

  constructor(arr: number[], lo: number, hi: number) {
    this.lo = lo;
    this.hi = hi;
    this.b = [0];
    if (lo === hi || arr.length === 0) return;
    const mid = (lo + hi) >> 1;
    const leftArr: number[] = [];
    const rightArr: number[] = [];
    for (const v of arr) {
      if (v <= mid) {
        leftArr.push(v);
        this.b.push(this.b[this.b.length - 1] + 1);
      } else {
        rightArr.push(v);
        this.b.push(this.b[this.b.length - 1]);
      }
    }
    this.left = new WaveletTree(leftArr, lo, mid);
    this.right = new WaveletTree(rightArr, mid + 1, hi);
  }

  // k-th smallest (1-indexed) in arr[l..r]
  kth(l: number, r: number, k: number): number {
    if (this.lo === this.hi) return this.lo;
    const lb = this.b[l];
    const rb = this.b[r + 1];
    const inLeft = rb - lb;
    if (k <= inLeft) {
      return this.left!.kth(lb, rb - 1, k);
    } else {
      const leftSize = l - lb;
      const rightL = l - lb;
      const rightR = r - rb + (r - l + 1 - inLeft) - 1 + rightL;
      return this.right!.kth(rightL, rightR, k - inLeft);
    }
  }
}
