/**
 * Lazy Segment Tree supporting range-sum queries and range-set/add updates.
 * Uses lazy propagation to defer updates, achieving O(log n) per operation.
 */
export class LazySegTree {
  private n: number;
  private tree: number[];
  private lazy: number[];      // additive lazy
  private lazySet: number[];   // set lazy (-1 = no set pending)

  constructor(arr: number[]) {
    this.n = arr.length;
    this.tree = new Array(4 * this.n).fill(0);
    this.lazy = new Array(4 * this.n).fill(0);
    this.lazySet = new Array(4 * this.n).fill(-1);
    if (this.n > 0) this.build(arr, 0, 0, this.n - 1);
  }

  private build(arr: number[], node: number, l: number, r: number): void {
    if (l === r) { this.tree[node] = arr[l]; return; }
    const mid = (l + r) >> 1;
    this.build(arr, 2 * node + 1, l, mid);
    this.build(arr, 2 * node + 2, mid + 1, r);
    this.tree[node] = this.tree[2 * node + 1] + this.tree[2 * node + 2];
  }

  private pushDown(node: number, l: number, r: number): void {
    const mid = (l + r) >> 1;
    const left = 2 * node + 1, right = 2 * node + 2;
    if (this.lazySet[node] !== -1) {
      const val = this.lazySet[node];
      this.tree[left] = val * (mid - l + 1);
      this.tree[right] = val * (r - mid);
      this.lazySet[left] = val;
      this.lazySet[right] = val;
      this.lazy[left] = 0;
      this.lazy[right] = 0;
      this.lazySet[node] = -1;
    }
    if (this.lazy[node] !== 0) {
      const add = this.lazy[node];
      this.tree[left] += add * (mid - l + 1);
      this.tree[right] += add * (r - mid);
      this.lazy[left] += add;
      this.lazy[right] += add;
      this.lazy[node] = 0;
    }
  }

  /** Range set: set all values in [ql, qr] to val */
  update(ql: number, qr: number, val: number): void {
    this._set(0, 0, this.n - 1, ql, qr, val);
  }

  private _set(node: number, l: number, r: number, ql: number, qr: number, val: number): void {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) {
      this.tree[node] = val * (r - l + 1);
      this.lazySet[node] = val;
      this.lazy[node] = 0;
      return;
    }
    this.pushDown(node, l, r);
    const mid = (l + r) >> 1;
    this._set(2 * node + 1, l, mid, ql, qr, val);
    this._set(2 * node + 2, mid + 1, r, ql, qr, val);
    this.tree[node] = this.tree[2 * node + 1] + this.tree[2 * node + 2];
  }

  /** Range add: add val to all elements in [ql, qr] */
  rangeAdd(ql: number, qr: number, val: number): void {
    this._add(0, 0, this.n - 1, ql, qr, val);
  }

  private _add(node: number, l: number, r: number, ql: number, qr: number, val: number): void {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) {
      this.tree[node] += val * (r - l + 1);
      this.lazy[node] += val;
      return;
    }
    this.pushDown(node, l, r);
    const mid = (l + r) >> 1;
    this._add(2 * node + 1, l, mid, ql, qr, val);
    this._add(2 * node + 2, mid + 1, r, ql, qr, val);
    this.tree[node] = this.tree[2 * node + 1] + this.tree[2 * node + 2];
  }

  /** Range sum query [ql, qr] */
  query(ql: number, qr: number): number {
    return this._query(0, 0, this.n - 1, ql, qr);
  }

  private _query(node: number, l: number, r: number, ql: number, qr: number): number {
    if (qr < l || r < ql) return 0;
    if (ql <= l && r <= qr) return this.tree[node];
    this.pushDown(node, l, r);
    const mid = (l + r) >> 1;
    return this._query(2 * node + 1, l, mid, ql, qr) +
           this._query(2 * node + 2, mid + 1, r, ql, qr);
  }
}
