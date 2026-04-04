/** Segment Tree with lazy propagation for range add + range sum queries. */
export class SegmentTreeLazy {
  private n: number;
  private tree: number[];
  private lazy: number[];

  constructor(n: number, initVal: number) {
    this.n = n;
    this.tree = new Array(4 * n).fill(0);
    this.lazy = new Array(4 * n).fill(0);
    if (initVal !== 0) this.build(Array(n).fill(initVal), 1, 0, n - 1);
  }

  static fromArray(arr: number[]): SegmentTreeLazy {
    const t = new SegmentTreeLazy(arr.length, 0);
    t.build(arr, 1, 0, arr.length - 1);
    return t;
  }

  private build(arr: number[], node: number, start: number, end: number): void {
    if (start === end) { this.tree[node] = arr[start]; return; }
    const mid = (start + end) >> 1;
    this.build(arr, 2 * node, start, mid);
    this.build(arr, 2 * node + 1, mid + 1, end);
    this.tree[node] = this.tree[2 * node] + this.tree[2 * node + 1];
  }

  private pushDown(node: number, start: number, end: number): void {
    if (this.lazy[node] === 0) return;
    const mid = (start + end) >> 1;
    const lc = 2 * node, rc = 2 * node + 1;
    this.tree[lc] += this.lazy[node] * (mid - start + 1);
    this.lazy[lc] += this.lazy[node];
    this.tree[rc] += this.lazy[node] * (end - mid);
    this.lazy[rc] += this.lazy[node];
    this.lazy[node] = 0;
  }

  rangeUpdate(l: number, r: number, val: number): void {
    this._update(1, 0, this.n - 1, l, r, val);
  }

  private _update(node: number, start: number, end: number, l: number, r: number, val: number): void {
    if (r < start || end < l) return;
    if (l <= start && end <= r) {
      this.tree[node] += val * (end - start + 1);
      this.lazy[node] += val;
      return;
    }
    this.pushDown(node, start, end);
    const mid = (start + end) >> 1;
    this._update(2 * node, start, mid, l, r, val);
    this._update(2 * node + 1, mid + 1, end, l, r, val);
    this.tree[node] = this.tree[2 * node] + this.tree[2 * node + 1];
  }

  rangeQuery(l: number, r: number): number {
    return this._query(1, 0, this.n - 1, l, r);
  }

  private _query(node: number, start: number, end: number, l: number, r: number): number {
    if (r < start || end < l) return 0;
    if (l <= start && end <= r) return this.tree[node];
    this.pushDown(node, start, end);
    const mid = (start + end) >> 1;
    return this._query(2 * node, start, mid, l, r) + this._query(2 * node + 1, mid + 1, end, l, r);
  }

  pointQuery(i: number): number {
    return this.rangeQuery(i, i);
  }
}
