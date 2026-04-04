// Wavelet Tree for range k-th smallest queries
// O(n log n) build, O(log n) per query
export class WaveletTreeRangeKth {
  private n: number;
  private lo: number;
  private hi: number;
  private left: WaveletTreeRangeKth | null = null;
  private right: WaveletTreeRangeKth | null = null;
  // b[i] = number of elements in [0..i-1] that went to left child
  private b: number[] = [];

  constructor(arr: number[], lo?: number, hi?: number) {
    this.n = arr.length;
    this.lo = lo ?? Math.min(...arr);
    this.hi = hi ?? Math.max(...arr);

    if (this.n === 0 || this.lo === this.hi) return;

    const mid = Math.floor((this.lo + this.hi) / 2);
    this.b = new Array(this.n + 1).fill(0);
    const leftArr: number[] = [];
    const rightArr: number[] = [];

    for (let i = 0; i < this.n; i++) {
      this.b[i + 1] = this.b[i];
      if (arr[i] <= mid) {
        leftArr.push(arr[i]);
        this.b[i + 1]++;
      } else {
        rightArr.push(arr[i]);
      }
    }

    this.left = new WaveletTreeRangeKth(leftArr, this.lo, mid);
    this.right = new WaveletTreeRangeKth(rightArr, mid + 1, this.hi);
  }

  // k-th smallest (1-indexed) in arr[l..r]
  kth(l: number, r: number, k: number): number {
    if (this.lo === this.hi) return this.lo;
    if (!this.left || !this.right) return this.lo;

    const inLeft = this.b[r + 1] - this.b[l];
    if (k <= inLeft) {
      return this.left.kth(this.b[l], this.b[r + 1] - 1, k);
    } else {
      const lb = l - this.b[l];
      const rb = r + 1 - this.b[r + 1];
      return this.right.kth(lb, rb - 1, k - inLeft);
    }
  }

  // count elements < val in arr[l..r]
  countLess(l: number, r: number, val: number): number {
    if (this.lo === this.hi || this.n === 0) {
      return this.lo < val ? r - l + 1 : 0;
    }
    if (!this.left || !this.right) return 0;

    const mid = Math.floor((this.lo + this.hi) / 2);
    if (val > mid) {
      const inLeft = this.b[r + 1] - this.b[l];
      const lb = l - this.b[l];
      const rb = r + 1 - this.b[r + 1];
      return inLeft + (rb > lb ? this.right.countLess(lb, rb - 1, val) : 0);
    } else {
      return this.left.countLess(this.b[l], this.b[r + 1] - 1, val);
    }
  }
}
