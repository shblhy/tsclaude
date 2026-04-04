/**
 * Segment Tree Beats (Ji Driver Segmentation / Chtholly Tree variant)
 * Supports range chmin, chmax, add operations with O(n log^2 n) amortized complexity.
 * Maintains: max, second_max, max_count, min, second_min, min_count, sum per node.
 */

interface Node {
  max: number;
  secMax: number;
  maxCnt: number;
  min: number;
  secMin: number;
  minCnt: number;
  sum: number;
  addLazy: number;
}

export class SegmentTreeBeats {
  private n: number;
  private tree: Node[];

  constructor(arr: number[]) {
    this.n = arr.length;
    this.tree = new Array(4 * this.n).fill(null).map(() => this.emptyNode());
    if (this.n > 0) this.build(arr, 1, 0, this.n - 1);
  }

  private emptyNode(): Node {
    return {
      max: -Infinity,
      secMax: -Infinity,
      maxCnt: 0,
      min: Infinity,
      secMin: Infinity,
      minCnt: 0,
      sum: 0,
      addLazy: 0,
    };
  }

  private build(arr: number[], node: number, l: number, r: number): void {
    if (l === r) {
      const v = arr[l];
      this.tree[node] = {
        max: v,
        secMax: -Infinity,
        maxCnt: 1,
        min: v,
        secMin: Infinity,
        minCnt: 1,
        sum: v,
        addLazy: 0,
      };
      return;
    }
    const mid = (l + r) >> 1;
    this.build(arr, 2 * node, l, mid);
    this.build(arr, 2 * node + 1, mid + 1, r);
    this.pushUp(node, r - l + 1);
  }

  private pushUp(node: number, size: number): void {
    const L = this.tree[2 * node];
    const R = this.tree[2 * node + 1];
    const t = this.tree[node];
    t.sum = L.sum + R.sum;

    // Merge max info
    if (L.max === R.max) {
      t.max = L.max;
      t.maxCnt = L.maxCnt + R.maxCnt;
      t.secMax = Math.max(L.secMax, R.secMax);
    } else if (L.max > R.max) {
      t.max = L.max;
      t.maxCnt = L.maxCnt;
      t.secMax = Math.max(L.secMax, R.max);
    } else {
      t.max = R.max;
      t.maxCnt = R.maxCnt;
      t.secMax = Math.max(L.max, R.secMax);
    }

    // Merge min info
    if (L.min === R.min) {
      t.min = L.min;
      t.minCnt = L.minCnt + R.minCnt;
      t.secMin = Math.min(L.secMin, R.secMin);
    } else if (L.min < R.min) {
      t.min = L.min;
      t.minCnt = L.minCnt;
      t.secMin = Math.min(L.secMin, R.min);
    } else {
      t.min = R.min;
      t.minCnt = R.minCnt;
      t.secMin = Math.min(L.min, R.secMin);
    }
  }

  private applyAdd(node: number, size: number, val: number): void {
    const t = this.tree[node];
    t.sum += val * size;
    t.max += val;
    if (t.secMax !== -Infinity) t.secMax += val;
    t.min += val;
    if (t.secMin !== Infinity) t.secMin += val;
    t.addLazy += val;
  }

  private applyChmin(node: number, size: number, val: number): void {
    const t = this.tree[node];
    if (val >= t.max) return;
    t.sum -= (t.max - val) * t.maxCnt;
    if (t.min === t.max) t.min = val;
    t.max = val;
  }

  private applyChmax(node: number, size: number, val: number): void {
    const t = this.tree[node];
    if (val <= t.min) return;
    t.sum += (val - t.min) * t.minCnt;
    if (t.max === t.min) t.max = val;
    t.min = val;
  }

  private pushDown(node: number, l: number, r: number): void {
    const mid = (l + r) >> 1;
    const lSize = mid - l + 1;
    const rSize = r - mid;
    const t = this.tree[node];

    if (t.addLazy !== 0) {
      this.applyAdd(2 * node, lSize, t.addLazy);
      this.applyAdd(2 * node + 1, rSize, t.addLazy);
      t.addLazy = 0;
    }

    // Push chmin
    if (t.max < this.tree[2 * node].max) {
      this.applyChmin(2 * node, lSize, t.max);
    }
    if (t.max < this.tree[2 * node + 1].max) {
      this.applyChmin(2 * node + 1, rSize, t.max);
    }

    // Push chmax
    if (t.min > this.tree[2 * node].min) {
      this.applyChmax(2 * node, lSize, t.min);
    }
    if (t.min > this.tree[2 * node + 1].min) {
      this.applyChmax(2 * node + 1, rSize, t.min);
    }
  }

  private updateAdd(
    node: number,
    l: number,
    r: number,
    ql: number,
    qr: number,
    val: number
  ): void {
    if (ql > r || qr < l) return;
    if (ql <= l && r <= qr) {
      this.applyAdd(node, r - l + 1, val);
      return;
    }
    this.pushDown(node, l, r);
    const mid = (l + r) >> 1;
    this.updateAdd(2 * node, l, mid, ql, qr, val);
    this.updateAdd(2 * node + 1, mid + 1, r, ql, qr, val);
    this.pushUp(node, r - l + 1);
  }

  private updateChmin(
    node: number,
    l: number,
    r: number,
    ql: number,
    qr: number,
    val: number
  ): void {
    if (ql > r || qr < l || val >= this.tree[node].max) return;
    if (ql <= l && r <= qr && val > this.tree[node].secMax) {
      this.applyChmin(node, r - l + 1, val);
      return;
    }
    this.pushDown(node, l, r);
    const mid = (l + r) >> 1;
    this.updateChmin(2 * node, l, mid, ql, qr, val);
    this.updateChmin(2 * node + 1, mid + 1, r, ql, qr, val);
    this.pushUp(node, r - l + 1);
  }

  private updateChmax(
    node: number,
    l: number,
    r: number,
    ql: number,
    qr: number,
    val: number
  ): void {
    if (ql > r || qr < l || val <= this.tree[node].min) return;
    if (ql <= l && r <= qr && val < this.tree[node].secMin) {
      this.applyChmax(node, r - l + 1, val);
      return;
    }
    this.pushDown(node, l, r);
    const mid = (l + r) >> 1;
    this.updateChmax(2 * node, l, mid, ql, qr, val);
    this.updateChmax(2 * node + 1, mid + 1, r, ql, qr, val);
    this.pushUp(node, r - l + 1);
  }

  private queryRange(
    node: number,
    l: number,
    r: number,
    ql: number,
    qr: number,
    type: "max" | "min" | "sum"
  ): number {
    if (ql > r || qr < l) {
      if (type === "max") return -Infinity;
      if (type === "min") return Infinity;
      return 0;
    }
    if (ql <= l && r <= qr) return this.tree[node][type];
    this.pushDown(node, l, r);
    const mid = (l + r) >> 1;
    const lv = this.queryRange(2 * node, l, mid, ql, qr, type);
    const rv = this.queryRange(2 * node + 1, mid + 1, r, ql, qr, type);
    if (type === "max") return Math.max(lv, rv);
    if (type === "min") return Math.min(lv, rv);
    return lv + rv;
  }

  /** Range add: add val to [l, r] */
  add(l: number, r: number, val: number): void {
    this.updateAdd(1, 0, this.n - 1, l, r, val);
  }

  /** Range chmin: set each element to min(element, val) in [l, r] */
  chmin(l: number, r: number, val: number): void {
    this.updateChmin(1, 0, this.n - 1, l, r, val);
  }

  /** Range chmax: set each element to max(element, val) in [l, r] */
  chmax(l: number, r: number, val: number): void {
    this.updateChmax(1, 0, this.n - 1, l, r, val);
  }

  /** Query max in [l, r] */
  queryMax(l: number, r: number): number {
    return this.queryRange(1, 0, this.n - 1, l, r, "max");
  }

  /** Query min in [l, r] */
  queryMin(l: number, r: number): number {
    return this.queryRange(1, 0, this.n - 1, l, r, "min");
  }

  /** Query sum in [l, r] */
  querySum(l: number, r: number): number {
    return this.queryRange(1, 0, this.n - 1, l, r, "sum");
  }
}
