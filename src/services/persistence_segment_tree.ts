interface PSNode {
  sum: number;
  left: number; // index into nodes array
  right: number;
}

export class PersistentSegTree {
  private nodes: PSNode[] = [];
  private roots: number[] = [];
  private n: number;

  constructor(arr: number[]) {
    this.n = arr.length;
    // null node at index 0
    this.nodes.push({ sum: 0, left: 0, right: 0 });
    this.roots.push(this.build(arr, 0, this.n - 1));
  }

  private build(arr: number[], l: number, r: number): number {
    const idx = this.nodes.length;
    this.nodes.push({ sum: 0, left: 0, right: 0 });
    if (l === r) {
      this.nodes[idx].sum = arr[l];
      return idx;
    }
    const mid = (l + r) >> 1;
    this.nodes[idx].left = this.build(arr, l, mid);
    this.nodes[idx].right = this.build(arr, mid + 1, r);
    this.nodes[idx].sum = this.nodes[this.nodes[idx].left].sum + this.nodes[this.nodes[idx].right].sum;
    return idx;
  }

  // Returns new version id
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
      return idx;
    }
    const mid = (l + r) >> 1;
    if (pos <= mid) {
      this.nodes[idx].left = this.updateNode(this.nodes[node].left, l, mid, pos, val);
    } else {
      this.nodes[idx].right = this.updateNode(this.nodes[node].right, mid + 1, r, pos, val);
    }
    this.nodes[idx].sum = this.nodes[this.nodes[idx].left].sum + this.nodes[this.nodes[idx].right].sum;
    return idx;
  }

  query(version: number, ql: number, qr: number): number {
    return this.queryNode(this.roots[version], 0, this.n - 1, ql, qr);
  }

  private queryNode(node: number, l: number, r: number, ql: number, qr: number): number {
    if (node === 0) return 0;
    if (ql <= l && r <= qr) return this.nodes[node].sum;
    const mid = (l + r) >> 1;
    let res = 0;
    if (ql <= mid) res += this.queryNode(this.nodes[node].left, l, mid, ql, qr);
    if (qr > mid) res += this.queryNode(this.nodes[node].right, mid + 1, r, ql, qr);
    return res;
  }
}
