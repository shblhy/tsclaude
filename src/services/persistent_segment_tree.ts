// Persistent Segment Tree: supports point update with version history
// Each update creates a new version by path copying (O(log n) nodes per update)

interface Node {
  left: number;  // index in node pool
  right: number;
  sum: number;
}

const NULL = 0;

export class PersistentSegmentTree {
  private n: number;
  private pool: Node[] = [{ left: NULL, right: NULL, sum: 0 }]; // pool[0] is null node

  constructor(n: number) {
    this.n = n;
  }

  private newNode(left: number, right: number, sum: number): number {
    this.pool.push({ left, right, sum });
    return this.pool.length - 1;
  }

  build(arr: number[]): number {
    return this._build(arr, 0, this.n - 1);
  }

  private _build(arr: number[], l: number, r: number): number {
    if (l === r) return this.newNode(NULL, NULL, arr[l] ?? 0);
    const mid = (l + r) >> 1;
    const lc = this._build(arr, l, mid);
    const rc = this._build(arr, mid + 1, r);
    return this.newNode(lc, rc, this.pool[lc].sum + this.pool[rc].sum);
  }

  // Returns new root after setting index pos to val
  update(root: number, l: number, r: number, pos: number, val: number): number {
    if (l === r) return this.newNode(NULL, NULL, val);
    const mid = (l + r) >> 1;
    const node = this.pool[root];
    if (pos <= mid) {
      const lc = this.update(node.left, l, mid, pos, val);
      return this.newNode(lc, node.right, this.pool[lc].sum + this.pool[node.right].sum);
    } else {
      const rc = this.update(node.right, mid + 1, r, pos, val);
      return this.newNode(node.left, rc, this.pool[node.left].sum + this.pool[rc].sum);
    }
  }

  // Sum in [ql, qr] using version rooted at root
  query(root: number, l: number, r: number, ql: number, qr: number): number {
    if (root === NULL) return 0;
    if (ql <= l && r <= qr) return this.pool[root].sum;
    const mid = (l + r) >> 1;
    const node = this.pool[root];
    let res = 0;
    if (ql <= mid) res += this.query(node.left, l, mid, ql, qr);
    if (qr > mid) res += this.query(node.right, mid + 1, r, ql, qr);
    return res;
  }
}
