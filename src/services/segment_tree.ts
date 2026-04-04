export class SegmentTree {
  private tree: number[];
  private n: number;

  constructor(data: number[]) {
    this.n = data.length;
    this.tree = new Array(4 * this.n).fill(0);
    this.build(data, 0, 0, this.n - 1);
  }

  private build(data: number[], node: number, start: number, end: number): void {
    if (start === end) { this.tree[node] = data[start]; return; }
    const mid = Math.floor((start + end) / 2);
    this.build(data, 2 * node + 1, start, mid);
    this.build(data, 2 * node + 2, mid + 1, end);
    this.tree[node] = this.tree[2 * node + 1] + this.tree[2 * node + 2];
  }

  update(idx: number, val: number): void {
    this.updateHelper(0, 0, this.n - 1, idx, val);
  }

  private updateHelper(node: number, start: number, end: number, idx: number, val: number): void {
    if (start === end) { this.tree[node] = val; return; }
    const mid = Math.floor((start + end) / 2);
    if (idx <= mid) this.updateHelper(2 * node + 1, start, mid, idx, val);
    else this.updateHelper(2 * node + 2, mid + 1, end, idx, val);
    this.tree[node] = this.tree[2 * node + 1] + this.tree[2 * node + 2];
  }

  query(l: number, r: number): number {
    return this.queryHelper(0, 0, this.n - 1, l, r);
  }

  private queryHelper(node: number, start: number, end: number, l: number, r: number): number {
    if (r < start || end < l) return 0;
    if (l <= start && end <= r) return this.tree[node];
    const mid = Math.floor((start + end) / 2);
    return this.queryHelper(2 * node + 1, start, mid, l, r) + this.queryHelper(2 * node + 2, mid + 1, end, l, r);
  }
}
