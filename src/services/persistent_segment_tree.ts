/**
 * PersistentSegmentTree 可持久化线段树
 * - 每次更新创建新版本，保留历史
 * - 支持历史版本区间查询
 */

interface PSTNode {
  left?: number;
  right?: number;
  sum: number;
}

export class PersistentSegmentTree {
  private nodes: PSTNode[] = [{ sum: 0 }];
  private roots: number[] = [];
  private n: number;

  constructor(arr: number[]) {
    this.n = arr.length;
    this.roots.push(this.build(arr, 0, this.n - 1));
  }

  private build(arr: number[], l: number, r: number): number {
    const idx = this.nodes.length;
    this.nodes.push({ sum: 0 });
    if (l === r) {
      this.nodes[idx].sum = arr[l];
    } else {
      const mid = (l + r) >> 1;
      const lc = this.build(arr, l, mid);
      const rc = this.build(arr, mid + 1, r);
      this.nodes[idx].left = lc;
      this.nodes[idx].right = rc;
      this.nodes[idx].sum = this.nodes[lc].sum + this.nodes[rc].sum;
    }
    return idx;
  }

  // Create new version with arr[pos] = val
  update(version: number, pos: number, val: number): number {
    const newRoot = this.updateNode(this.roots[version], 0, this.n - 1, pos, val);
    this.roots.push(newRoot);
    return this.roots.length - 1;
  }

  private updateNode(node: number, l: number, r: number, pos: number, val: number): number {
    const idx = this.nodes.length;
    this.nodes.push({ ...this.nodes[node] });
    if (l === r) {
      this.nodes[idx].sum = val;
    } else {
      const mid = (l + r) >> 1;
      if (pos <= mid) {
        this.nodes[idx].left = this.updateNode(this.nodes[node].left ?? 0, l, mid, pos, val);
      } else {
        this.nodes[idx].right = this.updateNode(this.nodes[node].right ?? 0, mid + 1, r, pos, val);
      }
      this.nodes[idx].sum = this.nodes[this.nodes[idx].left ?? 0].sum + this.nodes[this.nodes[idx].right ?? 0].sum;
    }
    return idx;
  }

  query(version: number, ql: number, qr: number): number {
    return this.queryNode(this.roots[version], 0, this.n - 1, ql, qr);
  }

  private queryNode(node: number, l: number, r: number, ql: number, qr: number): number {
    if (qr < l || r < ql) return 0;
    if (ql <= l && r <= qr) return this.nodes[node].sum;
    const mid = (l + r) >> 1;
    return this.queryNode(this.nodes[node].left ?? 0, l, mid, ql, qr) +
           this.queryNode(this.nodes[node].right ?? 0, mid + 1, r, ql, qr);
  }

  versionCount(): number { return this.roots.length; }
}
