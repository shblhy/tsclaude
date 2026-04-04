// Segment Beats (Ji Driver Segmentation) - supports chmin and range sum/max queries
const INF = Number.MAX_SAFE_INTEGER;

interface Node {
  max1: number;
  max2: number;
  maxCnt: number;
  sum: number;
}

export class SegmentBeats {
  private n: number;
  private tree: Node[];

  constructor(arr: number[]) {
    this.n = arr.length;
    this.tree = Array.from({ length: 4 * this.n }, () => ({
      max1: -INF,
      max2: -INF,
      maxCnt: 0,
      sum: 0,
    }));
    this.build(arr, 1, 0, this.n - 1);
  }

  private build(arr: number[], node: number, lo: number, hi: number): void {
    if (lo === hi) {
      this.tree[node] = { max1: arr[lo], max2: -INF, maxCnt: 1, sum: arr[lo] };
      return;
    }
    const mid = (lo + hi) >> 1;
    this.build(arr, 2 * node, lo, mid);
    this.build(arr, 2 * node + 1, mid + 1, hi);
    this.pushUp(node);
  }

  private pushUp(node: number): void {
    const l = this.tree[2 * node];
    const r = this.tree[2 * node + 1];
    this.tree[node].sum = l.sum + r.sum;
    if (l.max1 > r.max1) {
      this.tree[node].max1 = l.max1;
      this.tree[node].maxCnt = l.maxCnt;
      this.tree[node].max2 = Math.max(l.max2, r.max1);
    } else if (l.max1 < r.max1) {
      this.tree[node].max1 = r.max1;
      this.tree[node].maxCnt = r.maxCnt;
      this.tree[node].max2 = Math.max(l.max1, r.max2);
    } else {
      this.tree[node].max1 = l.max1;
      this.tree[node].maxCnt = l.maxCnt + r.maxCnt;
      this.tree[node].max2 = Math.max(l.max2, r.max2);
    }
  }

  private applyChmin(node: number, val: number): void {
    if (val >= this.tree[node].max1) return;
    this.tree[node].sum -= (this.tree[node].max1 - val) * this.tree[node].maxCnt;
    this.tree[node].max1 = val;
  }

  private pushDown(node: number): void {
    this.applyChmin(2 * node, this.tree[node].max1);
    this.applyChmin(2 * node + 1, this.tree[node].max1);
  }

  private updateRange(node: number, lo: number, hi: number, l: number, r: number, val: number): void {
    if (l > hi || r < lo || val >= this.tree[node].max1) return;
    if (l <= lo && hi <= r && val > this.tree[node].max2) {
      this.applyChmin(node, val);
      return;
    }
    this.pushDown(node);
    const mid = (lo + hi) >> 1;
    this.updateRange(2 * node, lo, mid, l, r, val);
    this.updateRange(2 * node + 1, mid + 1, hi, l, r, val);
    this.pushUp(node);
  }

  private getSumRange(node: number, lo: number, hi: number, l: number, r: number): number {
    if (l > hi || r < lo) return 0;
    if (l <= lo && hi <= r) return this.tree[node].sum;
    this.pushDown(node);
    const mid = (lo + hi) >> 1;
    return (
      this.getSumRange(2 * node, lo, mid, l, r) +
      this.getSumRange(2 * node + 1, mid + 1, hi, l, r)
    );
  }

  private getMaxRange(node: number, lo: number, hi: number, l: number, r: number): number {
    if (l > hi || r < lo) return -INF;
    if (l <= lo && hi <= r) return this.tree[node].max1;
    this.pushDown(node);
    const mid = (lo + hi) >> 1;
    return Math.max(
      this.getMaxRange(2 * node, lo, mid, l, r),
      this.getMaxRange(2 * node + 1, mid + 1, hi, l, r)
    );
  }

  // Set all elements in [l, r] to min(element, val)
  chmin(l: number, r: number, val: number): void {
    this.updateRange(1, 0, this.n - 1, l, r, val);
  }

  querySum(l: number, r: number): number {
    return this.getSumRange(1, 0, this.n - 1, l, r);
  }

  queryMax(l: number, r: number): number {
    return this.getMaxRange(1, 0, this.n - 1, l, r);
  }
}
