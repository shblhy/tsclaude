/**
 * SegmentTree - 线段树
 *
 * 支持区间查询（范围最小值/最大值/求和）和单点更新的数据结构。
 * 时间复杂度：O(log n) 查询和更新，O(n) 构建。
 */

export type SegmentTreeOperation = 'sum' | 'min' | 'max';

export class SegmentTree {
  private tree: number[];
  private readonly n: number;
  private readonly op: SegmentTreeOperation;

  constructor(values: number[], operation: SegmentTreeOperation = 'sum') {
    this.n = values.length;
    this.op = operation;
    this.tree = new Array(4 * this.n).fill(this.identity());
    if (this.n > 0) this.build(values, 1, 0, this.n - 1);
  }

  /** 查询区间 [l, r] 的聚合值（0-based） */
  query(l: number, r: number): number {
    if (l < 0 || r >= this.n || l > r) throw new RangeError('Invalid range');
    return this.queryHelper(1, 0, this.n - 1, l, r);
  }

  /** 更新索引 i 的值 */
  update(i: number, value: number): void {
    if (i < 0 || i >= this.n) throw new RangeError('Index out of bounds');
    this.updateHelper(1, 0, this.n - 1, i, value);
  }

  /** 获取数组长度 */
  get length(): number {
    return this.n;
  }

  private identity(): number {
    switch (this.op) {
      case 'sum': return 0;
      case 'min': return Infinity;
      case 'max': return -Infinity;
    }
  }

  private combine(a: number, b: number): number {
    switch (this.op) {
      case 'sum': return a + b;
      case 'min': return Math.min(a, b);
      case 'max': return Math.max(a, b);
    }
  }

  private build(values: number[], node: number, start: number, end: number): void {
    if (start === end) {
      this.tree[node] = values[start];
      return;
    }
    const mid = Math.floor((start + end) / 2);
    this.build(values, 2 * node, start, mid);
    this.build(values, 2 * node + 1, mid + 1, end);
    this.tree[node] = this.combine(this.tree[2 * node], this.tree[2 * node + 1]);
  }

  private queryHelper(node: number, start: number, end: number, l: number, r: number): number {
    if (r < start || end < l) return this.identity();
    if (l <= start && end <= r) return this.tree[node];
    const mid = Math.floor((start + end) / 2);
    return this.combine(
      this.queryHelper(2 * node, start, mid, l, r),
      this.queryHelper(2 * node + 1, mid + 1, end, l, r),
    );
  }

  private updateHelper(node: number, start: number, end: number, i: number, value: number): void {
    if (start === end) {
      this.tree[node] = value;
      return;
    }
    const mid = Math.floor((start + end) / 2);
    if (i <= mid) this.updateHelper(2 * node, start, mid, i, value);
    else this.updateHelper(2 * node + 1, mid + 1, end, i, value);
    this.tree[node] = this.combine(this.tree[2 * node], this.tree[2 * node + 1]);
  }
}
