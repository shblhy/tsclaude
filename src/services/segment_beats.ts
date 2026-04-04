/**
 * SegmentBeats - 吉司机线段树（Segment Tree Beats）
 * - 支持区间 chmin（将所有元素变为 min(elem, v)）
 * - 支持区间求和、区间最大值查询
 */

interface Node {
  sum: number;
  max1: number; // first maximum
  max2: number; // second maximum (strict)
  cntMax: number; // count of max1
}

export class SegmentBeats {
  private n: number;
  private tree: Node[];

  constructor(arr: number[]) {
    this.n = arr.length;
    this.tree = Array.from({ length: 4 * this.n }, () => ({
      sum: 0, max1: -Infinity, max2: -Infinity, cntMax: 0
    }));
    this.build(arr, 1, 0, this.n - 1);
  }

  private build(arr: number[], node: number, l: number, r: number): void {
    if (l === r) {
      this.tree[node] = { sum: arr[l], max1: arr[l], max2: -Infinity, cntMax: 1 };
      return;
    }
    const mid = (l + r) >> 1;
    this.build(arr, 2 * node, l, mid);
    this.build(arr, 2 * node + 1, mid + 1, r);
    this.pushUp(node);
  }

  private pushUp(node: number): void {
    const l = this.tree[2 * node];
    const r = this.tree[2 * node + 1];
    this.tree[node].sum = l.sum + r.sum;

    if (l.max1 === r.max1) {
      this.tree[node].max1 = l.max1;
      this.tree[node].cntMax = l.cntMax + r.cntMax;
      this.tree[node].max2 = Math.max(l.max2, r.max2);
    } else if (l.max1 > r.max1) {
      this.tree[node].max1 = l.max1;
      this.tree[node].cntMax = l.cntMax;
      this.tree[node].max2 = Math.max(l.max2, r.max1);
    } else {
      this.tree[node].max1 = r.max1;
      this.tree[node].cntMax = r.cntMax;
      this.tree[node].max2 = Math.max(l.max1, r.max2);
    }
  }

  private pushDown(node: number): void {
    const t = this.tree[node];
    if (t.max1 < this.tree[2 * node].max1) {
      this.applyChmin(2 * node, t.max1);
    }
    if (t.max1 < this.tree[2 * node + 1].max1) {
      this.applyChmin(2 * node + 1, t.max1);
    }
  }

  private applyChmin(node: number, v: number): void {
    const t = this.tree[node];
    if (v >= t.max1) return;
    t.sum -= (t.max1 - v) * t.cntMax;
    t.max1 = v;
  }

  rangeChmin(ql: number, qr: number, v: number): void {
    this.updateChmin(1, 0, this.n - 1, ql, qr, v);
  }

  private updateChmin(node: number, l: number, r: number, ql: number, qr: number, v: number): void {
    if (ql > r || qr < l || v >= this.tree[node].max1) return;
    if (ql <= l && r <= qr && v > this.tree[node].max2) {
      this.applyChmin(node, v);
      return;
    }
    this.pushDown(node);
    const mid = (l + r) >> 1;
    this.updateChmin(2 * node, l, mid, ql, qr, v);
    this.updateChmin(2 * node + 1, mid + 1, r, ql, qr, v);
    this.pushUp(node);
  }

  querySum(ql: number, qr: number): number {
    return this.queryS(1, 0, this.n - 1, ql, qr);
  }

  private queryS(node: number, l: number, r: number, ql: number, qr: number): number {
    if (ql > r || qr < l) return 0;
    if (ql <= l && r <= qr) return this.tree[node].sum;
    this.pushDown(node);
    const mid = (l + r) >> 1;
    return this.queryS(2 * node, l, mid, ql, qr) + this.queryS(2 * node + 1, mid + 1, r, ql, qr);
  }

  queryMax(ql: number, qr: number): number {
    return this.queryM(1, 0, this.n - 1, ql, qr);
  }

  private queryM(node: number, l: number, r: number, ql: number, qr: number): number {
    if (ql > r || qr < l) return -Infinity;
    if (ql <= l && r <= qr) return this.tree[node].max1;
    this.pushDown(node);
    const mid = (l + r) >> 1;
    return Math.max(this.queryM(2 * node, l, mid, ql, qr), this.queryM(2 * node + 1, mid + 1, r, ql, qr));
  }
}
