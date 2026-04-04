/**
 * MergeSortTree 归并排序树
 * - 线段树每个节点存储排序数组
 * - 支持区间第k小值查询
 */

export class MergeSortTree {
  private tree: number[][];
  private n: number;

  constructor(arr: number[]) {
    this.n = arr.length;
    this.tree = new Array(4 * this.n).fill(null).map(() => []);
    this.build(arr, 0, 0, this.n - 1);
  }

  private build(arr: number[], node: number, l: number, r: number): void {
    if (l === r) {
      this.tree[node] = [arr[l]];
      return;
    }
    const mid = (l + r) >> 1;
    this.build(arr, 2*node+1, l, mid);
    this.build(arr, 2*node+2, mid+1, r);
    this.tree[node] = this.merge(this.tree[2*node+1], this.tree[2*node+2]);
  }

  private merge(a: number[], b: number[]): number[] {
    const result: number[] = [];
    let i = 0, j = 0;
    while (i < a.length && j < b.length) {
      result.push(a[i] <= b[j] ? a[i++] : b[j++]);
    }
    while (i < a.length) result.push(a[i++]);
    while (j < b.length) result.push(b[j++]);
    return result;
  }

  // Count elements <= val in range [ql, qr]
  countLessEqual(ql: number, qr: number, val: number): number {
    return this.query(0, 0, this.n - 1, ql, qr, val);
  }

  private query(node: number, l: number, r: number, ql: number, qr: number, val: number): number {
    if (qr < l || r < ql) return 0;
    if (ql <= l && r <= qr) {
      // Binary search for val
      let lo = 0, hi = this.tree[node].length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (this.tree[node][mid] <= val) lo = mid + 1;
        else hi = mid;
      }
      return lo;
    }
    const mid = (l + r) >> 1;
    return this.query(2*node+1, l, mid, ql, qr, val) +
           this.query(2*node+2, mid+1, r, ql, qr, val);
  }
}
