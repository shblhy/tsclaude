/**
 * Persistent Segment Tree (functional / version-controlled segment tree).
 * Each update creates a new root, sharing unchanged nodes with previous versions.
 * Supports O(log n) point update and range-sum query per version.
 */
interface Node {
  sum: number;
  left: Node | null;
  right: Node | null;
}

function makeNode(sum: number, left: Node | null, right: Node | null): Node {
  return { sum, left, right };
}

export class PersistentSegTree {
  private n: number;
  private roots: Node[];

  constructor(arr: number[]) {
    this.n = arr.length;
    this.roots = [];
    if (this.n > 0) {
      const root = this.build(arr, 0, this.n - 1);
      this.roots.push(root);
    }
  }

  private build(arr: number[], l: number, r: number): Node {
    if (l === r) return makeNode(arr[l], null, null);
    const mid = (l + r) >> 1;
    const left = this.build(arr, l, mid);
    const right = this.build(arr, mid + 1, r);
    return makeNode(left.sum + right.sum, left, right);
  }

  /** Create new version by updating index idx to val, based on given version */
  update(baseVersion: number, idx: number, val: number): void {
    const newRoot = this._update(this.roots[baseVersion], 0, this.n - 1, idx, val);
    this.roots.push(newRoot);
  }

  private _update(node: Node, l: number, r: number, idx: number, val: number): Node {
    if (l === r) return makeNode(val, null, null);
    const mid = (l + r) >> 1;
    if (idx <= mid) {
      const newLeft = this._update(node.left!, l, mid, idx, val);
      return makeNode(newLeft.sum + node.right!.sum, newLeft, node.right);
    } else {
      const newRight = this._update(node.right!, mid + 1, r, idx, val);
      return makeNode(node.left!.sum + newRight.sum, node.left, newRight);
    }
  }

  /** Range sum query [ql, qr] on given version */
  query(version: number, ql: number, qr: number): number {
    return this._query(this.roots[version], 0, this.n - 1, ql, qr);
  }

  private _query(node: Node | null, l: number, r: number, ql: number, qr: number): number {
    if (!node || qr < l || r < ql) return 0;
    if (ql <= l && r <= qr) return node.sum;
    const mid = (l + r) >> 1;
    return this._query(node.left, l, mid, ql, qr) +
           this._query(node.right, mid + 1, r, ql, qr);
  }

  versionCount(): number {
    return this.roots.length;
  }
}
