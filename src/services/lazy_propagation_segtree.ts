/**
 * LazyPropagationSegTree 懒惰传播线段树
 * - 支持范围更新和范围查询
 * - 使用懒惰标记延迟更新
 */

export class LazyPropagationSegTree {
  private tree: number[];
  private lazy: number[];
  private n: number;

  constructor(arr: number[]) {
    this.n = arr.length;
    this.tree = new Array(4 * this.n).fill(0);
    this.lazy = new Array(4 * this.n).fill(0);
    this.build(arr, 0, 0, this.n - 1);
  }

  private build(arr: number[], node: number, start: number, end: number): void {
    if (start === end) {
      this.tree[node] = arr[start];
    } else {
      const mid = (start + end) >> 1;
      this.build(arr, 2*node+1, start, mid);
      this.build(arr, 2*node+2, mid+1, end);
      this.tree[node] = this.tree[2*node+1] + this.tree[2*node+2];
    }
  }

  private propagate(node: number, start: number, end: number): void {
    if (this.lazy[node] !== 0) {
      const mid = (start + end) >> 1;
      const len = end - start + 1;
      this.tree[2*node+1] += this.lazy[node] * (mid - start + 1);
      this.tree[2*node+2] += this.lazy[node] * (end - mid);
      this.lazy[2*node+1] += this.lazy[node];
      this.lazy[2*node+2] += this.lazy[node];
      this.lazy[node] = 0;
    }
  }

  rangeAdd(l: number, r: number, val: number): void {
    this.update(0, 0, this.n-1, l, r, val);
  }

  private update(node: number, start: number, end: number, l: number, r: number, val: number): void {
    if (r < start || end < l) return;
    if (l <= start && end <= r) {
      this.tree[node] += val * (end - start + 1);
      this.lazy[node] += val;
      return;
    }
    this.propagate(node, start, end);
    const mid = (start + end) >> 1;
    this.update(2*node+1, start, mid, l, r, val);
    this.update(2*node+2, mid+1, end, l, r, val);
    this.tree[node] = this.tree[2*node+1] + this.tree[2*node+2];
  }

  rangeSum(l: number, r: number): number {
    return this.query(0, 0, this.n-1, l, r);
  }

  private query(node: number, start: number, end: number, l: number, r: number): number {
    if (r < start || end < l) return 0;
    if (l <= start && end <= r) return this.tree[node];
    this.propagate(node, start, end);
    const mid = (start + end) >> 1;
    return this.query(2*node+1, start, mid, l, r) +
           this.query(2*node+2, mid+1, end, l, r);
  }
}
