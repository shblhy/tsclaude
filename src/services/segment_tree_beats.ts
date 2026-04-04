// Segment Tree Beats (Ji Driver Segmentation)
// Supports range chmin, range chmax, range add, range sum/max/min queries
// O(n log^2 n) amortized for chmin/chmax operations

interface Node {
  max1: number;   // first maximum
  max2: number;   // second maximum (strict)
  cntMax: number; // count of max elements
  min1: number;   // first minimum
  min2: number;   // second minimum (strict)
  cntMin: number;
  sum: number;
  lazyAdd: number;
  lazyChmin: number;  // pending chmin (infinity = none)
  lazyChmax: number;  // pending chmax (-infinity = none)
}

export class SegmentTreeBeats {
  private n: number;
  private tree: Node[];

  constructor(arr: number[]) {
    this.n = arr.length;
    this.tree = new Array(4 * this.n);
    for (let i = 0; i < this.tree.length; i++) {
      this.tree[i] = { max1: -Infinity, max2: -Infinity, cntMax: 0, min1: Infinity, min2: Infinity, cntMin: 0, sum: 0, lazyAdd: 0, lazyChmin: Infinity, lazyChmax: -Infinity };
    }
    if (this.n > 0) this.build(arr, 1, 0, this.n - 1);
  }

  private build(arr: number[], node: number, l: number, r: number): void {
    if (l === r) {
      this.tree[node] = { max1: arr[l], max2: -Infinity, cntMax: 1, min1: arr[l], min2: Infinity, cntMin: 1, sum: arr[l], lazyAdd: 0, lazyChmin: Infinity, lazyChmax: -Infinity };
      return;
    }
    const mid = (l + r) >> 1;
    this.build(arr, 2 * node, l, mid);
    this.build(arr, 2 * node + 1, mid + 1, r);
    this.pushUp(node);
  }

  private pushUp(node: number): void {
    const L = this.tree[2 * node], R = this.tree[2 * node + 1], N = this.tree[node];
    N.sum = L.sum + R.sum;
    if (L.max1 === R.max1) { N.max1 = L.max1; N.cntMax = L.cntMax + R.cntMax; N.max2 = Math.max(L.max2, R.max2); }
    else if (L.max1 > R.max1) { N.max1 = L.max1; N.cntMax = L.cntMax; N.max2 = Math.max(L.max2, R.max1); }
    else { N.max1 = R.max1; N.cntMax = R.cntMax; N.max2 = Math.max(L.max1, R.max2); }
    if (L.min1 === R.min1) { N.min1 = L.min1; N.cntMin = L.cntMin + R.cntMin; N.min2 = Math.min(L.min2, R.min2); }
    else if (L.min1 < R.min1) { N.min1 = L.min1; N.cntMin = L.cntMin; N.min2 = Math.min(L.min2, R.min1); }
    else { N.min1 = R.min1; N.cntMin = R.cntMin; N.min2 = Math.min(L.min1, R.min2); }
  }

  private applyAdd(node: number, v: number): void {
    const N = this.tree[node];
    N.sum += v * (/* count */ this.subtreeSize(node));
    N.max1 += v; if (N.max2 !== -Infinity) N.max2 += v;
    N.min1 += v; if (N.min2 !== Infinity) N.min2 += v;
    N.lazyAdd += v;
    if (N.lazyChmin !== Infinity) N.lazyChmin += v;
    if (N.lazyChmax !== -Infinity) N.lazyChmax += v;
  }

  private subtreeSizes: number[] = [];

  private applyChmin(node: number, v: number): void {
    const N = this.tree[node];
    if (v >= N.max1) return;
    N.sum -= (N.max1 - v) * N.cntMax;
    if (N.min1 === N.max1) N.min1 = v;
    if (N.min2 === N.max1) N.min2 = v; // edge case
    N.max1 = v;
    N.lazyChmin = Math.min(N.lazyChmin, v);
    // also limit lazyChmax
    if (N.lazyChmax > v) N.lazyChmax = v;
  }

  private applyChmax(node: number, v: number): void {
    const N = this.tree[node];
    if (v <= N.min1) return;
    N.sum += (v - N.min1) * N.cntMin;
    if (N.max1 === N.min1) N.max1 = v;
    if (N.max2 === N.min1) N.max2 = v;
    N.min1 = v;
    N.lazyChmax = Math.max(N.lazyChmax, v);
    if (N.lazyChmin < v) N.lazyChmin = v;
  }

  // We track sizes per node
  private sizes: Map<number, number> = new Map();

  private getSize(node: number, l: number, r: number): number {
    return r - l + 1;
  }

  private pushDown(node: number, l: number, r: number): void {
    const mid = (l + r) >> 1;
    const N = this.tree[node];
    if (N.lazyAdd !== 0) {
      this.applyAddWithSize(2 * node, l, mid, N.lazyAdd);
      this.applyAddWithSize(2 * node + 1, mid + 1, r, N.lazyAdd);
      N.lazyAdd = 0;
    }
    if (N.lazyChmin !== Infinity) {
      this.applyChminNode(2 * node, N.lazyChmin);
      this.applyChminNode(2 * node + 1, N.lazyChmin);
      N.lazyChmin = Infinity;
    }
    if (N.lazyChmax !== -Infinity) {
      this.applyChmaxNode(2 * node, N.lazyChmax);
      this.applyChmaxNode(2 * node + 1, N.lazyChmax);
      N.lazyChmax = -Infinity;
    }
  }

  private applyAddWithSize(node: number, l: number, r: number, v: number): void {
    const N = this.tree[node];
    N.sum += v * (r - l + 1);
    N.max1 += v; if (N.max2 !== -Infinity) N.max2 += v;
    N.min1 += v; if (N.min2 !== Infinity) N.min2 += v;
    N.lazyAdd += v;
    if (N.lazyChmin !== Infinity) N.lazyChmin += v;
    if (N.lazyChmax !== -Infinity) N.lazyChmax += v;
  }

  private applyChminNode(node: number, v: number): void {
    const N = this.tree[node];
    if (v >= N.max1) return;
    N.sum -= (N.max1 - v) * N.cntMax;
    if (N.min1 === N.max1) N.min1 = v;
    N.max1 = v;
    if (N.lazyChmin !== Infinity) N.lazyChmin = Math.min(N.lazyChmin, v);
    else N.lazyChmin = v;
    if (N.lazyChmax > v) N.lazyChmax = v;
  }

  private applyChmaxNode(node: number, v: number): void {
    const N = this.tree[node];
    if (v <= N.min1) return;
    N.sum += (v - N.min1) * N.cntMin;
    if (N.max1 === N.min1) N.max1 = v;
    N.min1 = v;
    if (N.lazyChmax !== -Infinity) N.lazyChmax = Math.max(N.lazyChmax, v);
    else N.lazyChmax = v;
    if (N.lazyChmin < v) N.lazyChmin = v;
  }

  private subtreeSize(node: number): number {
    // not used in new impl
    return 1;
  }

  private updateAdd(node: number, l: number, r: number, ql: number, qr: number, v: number): void {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) { this.applyAddWithSize(node, l, r, v); return; }
    this.pushDown(node, l, r);
    const mid = (l + r) >> 1;
    this.updateAdd(2 * node, l, mid, ql, qr, v);
    this.updateAdd(2 * node + 1, mid + 1, r, ql, qr, v);
    this.pushUp(node);
  }

  private updateChmin(node: number, l: number, r: number, ql: number, qr: number, v: number): void {
    if (qr < l || r < ql || this.tree[node].max1 <= v) return;
    if (ql <= l && r <= qr && this.tree[node].max2 < v) { this.applyChminNode(node, v); return; }
    this.pushDown(node, l, r);
    const mid = (l + r) >> 1;
    this.updateChmin(2 * node, l, mid, ql, qr, v);
    this.updateChmin(2 * node + 1, mid + 1, r, ql, qr, v);
    this.pushUp(node);
  }

  private updateChmax(node: number, l: number, r: number, ql: number, qr: number, v: number): void {
    if (qr < l || r < ql || this.tree[node].min1 >= v) return;
    if (ql <= l && r <= qr && this.tree[node].min2 > v) { this.applyChmaxNode(node, v); return; }
    this.pushDown(node, l, r);
    const mid = (l + r) >> 1;
    this.updateChmax(2 * node, l, mid, ql, qr, v);
    this.updateChmax(2 * node + 1, mid + 1, r, ql, qr, v);
    this.pushUp(node);
  }

  private querySum_(node: number, l: number, r: number, ql: number, qr: number): number {
    if (qr < l || r < ql) return 0;
    if (ql <= l && r <= qr) return this.tree[node].sum;
    this.pushDown(node, l, r);
    const mid = (l + r) >> 1;
    return this.querySum_(2 * node, l, mid, ql, qr) + this.querySum_(2 * node + 1, mid + 1, r, ql, qr);
  }

  private queryMax_(node: number, l: number, r: number, ql: number, qr: number): number {
    if (qr < l || r < ql) return -Infinity;
    if (ql <= l && r <= qr) return this.tree[node].max1;
    this.pushDown(node, l, r);
    const mid = (l + r) >> 1;
    return Math.max(this.queryMax_(2 * node, l, mid, ql, qr), this.queryMax_(2 * node + 1, mid + 1, r, ql, qr));
  }

  private queryMin_(node: number, l: number, r: number, ql: number, qr: number): number {
    if (qr < l || r < ql) return Infinity;
    if (ql <= l && r <= qr) return this.tree[node].min1;
    this.pushDown(node, l, r);
    const mid = (l + r) >> 1;
    return Math.min(this.queryMin_(2 * node, l, mid, ql, qr), this.queryMin_(2 * node + 1, mid + 1, r, ql, qr));
  }

  rangeAdd(l: number, r: number, v: number): void {
    this.updateAdd(1, 0, this.n - 1, l, r, v);
  }

  rangeChmin(l: number, r: number, v: number): void {
    this.updateChmin(1, 0, this.n - 1, l, r, v);
  }

  rangeChmax(l: number, r: number, v: number): void {
    this.updateChmax(1, 0, this.n - 1, l, r, v);
  }

  querySum(l: number, r: number): number {
    return this.querySum_(1, 0, this.n - 1, l, r);
  }

  queryMax(l: number, r: number): number {
    return this.queryMax_(1, 0, this.n - 1, l, r);
  }

  queryMin(l: number, r: number): number {
    return this.queryMin_(1, 0, this.n - 1, l, r);
  }
}
