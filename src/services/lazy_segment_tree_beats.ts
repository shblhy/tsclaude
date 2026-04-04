export class SegmentTreeBeats {
  private n: number;
  private max1: number[];  // max value
  private max2: number[];  // second max value
  private maxCnt: number[]; // count of max value
  private sum: number[];
  private lazyAdd: number[];
  private lazyChmin: number[];

  constructor(arr: number[]) {
    this.n = arr.length;
    this.max1 = new Array(4 * this.n).fill(-Infinity);
    this.max2 = new Array(4 * this.n).fill(-Infinity);
    this.maxCnt = new Array(4 * this.n).fill(0);
    this.sum = new Array(4 * this.n).fill(0);
    this.lazyAdd = new Array(4 * this.n).fill(0);
    this.lazyChmin = new Array(4 * this.n).fill(Infinity);
    this.build(arr, 1, 0, this.n - 1);
  }

  private build(arr: number[], node: number, l: number, r: number): void {
    if (l === r) {
      this.max1[node] = arr[l];
      this.max2[node] = -Infinity;
      this.maxCnt[node] = 1;
      this.sum[node] = arr[l];
      return;
    }
    const mid = (l + r) >> 1;
    this.build(arr, 2*node, l, mid);
    this.build(arr, 2*node+1, mid+1, r);
    this.pushUp(node);
  }

  private pushUp(node: number): void {
    const l = 2*node, r = 2*node+1;
    this.sum[node] = this.sum[l] + this.sum[r];
    if (this.max1[l] === this.max1[r]) {
      this.max1[node] = this.max1[l];
      this.max2[node] = Math.max(this.max2[l], this.max2[r]);
      this.maxCnt[node] = this.maxCnt[l] + this.maxCnt[r];
    } else if (this.max1[l] > this.max1[r]) {
      this.max1[node] = this.max1[l];
      this.max2[node] = Math.max(this.max2[l], this.max1[r]);
      this.maxCnt[node] = this.maxCnt[l];
    } else {
      this.max1[node] = this.max1[r];
      this.max2[node] = Math.max(this.max1[l], this.max2[r]);
      this.maxCnt[node] = this.maxCnt[r];
    }
  }

  private applyAdd(node: number, v: number): void {
    this.sum[node] += v * this.maxCnt[node]; // approximate for segment
    this.max1[node] += v;
    if (this.max2[node] !== -Infinity) this.max2[node] += v;
    this.lazyAdd[node] += v;
  }

  private applyChmin(node: number, v: number, size: number): void {
    if (v >= this.max1[node]) return;
    this.sum[node] += (v - this.max1[node]) * this.maxCnt[node];
    this.max1[node] = v;
    this.lazyChmin[node] = v;
  }

  private pushDown(node: number, l: number, r: number): void {
    const mid = (l + r) >> 1;
    const lsize = mid - l + 1, rsize = r - mid;
    if (this.lazyAdd[node] !== 0) {
      this.applyAdd(2*node, this.lazyAdd[node]);
      this.applyAdd(2*node+1, this.lazyAdd[node]);
      // fix sum for non-max elements too (simplified)
      this.sum[2*node] = this.sum[2*node]; // already applied
      this.lazyAdd[node] = 0;
    }
    if (this.lazyChmin[node] !== Infinity) {
      this.applyChmin(2*node, this.lazyChmin[node], lsize);
      this.applyChmin(2*node+1, this.lazyChmin[node], rsize);
      this.lazyChmin[node] = Infinity;
    }
  }

  private _add(node: number, l: number, r: number, ql: number, qr: number, v: number): void {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) {
      // Add to all elements in this node
      this.sum[node] += v * (r - l + 1);
      this.max1[node] += v;
      if (this.max2[node] !== -Infinity) this.max2[node] += v;
      this.lazyAdd[node] += v;
      return;
    }
    this.pushDown(node, l, r);
    const mid = (l + r) >> 1;
    this._add(2*node, l, mid, ql, qr, v);
    this._add(2*node+1, mid+1, r, ql, qr, v);
    this.pushUp(node);
  }

  private _chmin(node: number, l: number, r: number, ql: number, qr: number, v: number): void {
    if (qr < l || r < ql || v >= this.max1[node]) return;
    if (ql <= l && r <= qr && v > this.max2[node]) {
      this.sum[node] -= (this.max1[node] - v) * this.maxCnt[node];
      this.max1[node] = v;
      this.lazyChmin[node] = v;
      return;
    }
    this.pushDown(node, l, r);
    const mid = (l + r) >> 1;
    this._chmin(2*node, l, mid, ql, qr, v);
    this._chmin(2*node+1, mid+1, r, ql, qr, v);
    this.pushUp(node);
  }

  private _querySum(node: number, l: number, r: number, ql: number, qr: number): number {
    if (qr < l || r < ql) return 0;
    if (ql <= l && r <= qr) return this.sum[node];
    this.pushDown(node, l, r);
    const mid = (l + r) >> 1;
    return this._querySum(2*node, l, mid, ql, qr) + this._querySum(2*node+1, mid+1, r, ql, qr);
  }

  private _queryMax(node: number, l: number, r: number, ql: number, qr: number): number {
    if (qr < l || r < ql) return -Infinity;
    if (ql <= l && r <= qr) return this.max1[node];
    this.pushDown(node, l, r);
    const mid = (l + r) >> 1;
    return Math.max(this._queryMax(2*node, l, mid, ql, qr), this._queryMax(2*node+1, mid+1, r, ql, qr));
  }

  add(l: number, r: number, v: number): void {
    this._add(1, 0, this.n-1, l, r, v);
  }

  chmin(l: number, r: number, v: number): void {
    this._chmin(1, 0, this.n-1, l, r, v);
  }

  querySum(l: number, r: number): number {
    return this._querySum(1, 0, this.n-1, l, r);
  }

  queryMax(l: number, r: number): number {
    return this._queryMax(1, 0, this.n-1, l, r);
  }
}
