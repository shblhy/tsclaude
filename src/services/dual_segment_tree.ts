type Operation = 'add' | 'assign';

export class DualSegmentTree {
  private n: number;
  private lazy: number[];
  private initial: number;
  private op: Operation;

  constructor(n: number, initial: number = 0, op: Operation = 'add') {
    this.n = n;
    this.initial = initial;
    this.op = op;
    this.lazy = new Array(4 * n).fill(op === 'add' ? 0 : initial);
  }

  private push(node: number): void {
    if (this.op === 'add') {
      this.lazy[2*node] += this.lazy[node];
      this.lazy[2*node+1] += this.lazy[node];
      this.lazy[node] = 0;
    } else {
      // assign: propagate assignment
      if (this.lazy[node] !== this.initial) {
        this.lazy[2*node] = this.lazy[node];
        this.lazy[2*node+1] = this.lazy[node];
        this.lazy[node] = this.initial; // reset to 'no assignment'
      }
    }
  }

  private update(node: number, l: number, r: number, ql: number, qr: number, v: number): void {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) {
      if (this.op === 'add') this.lazy[node] += v;
      else this.lazy[node] = v;
      return;
    }
    this.push(node);
    const mid = (l + r) >> 1;
    this.update(2*node, l, mid, ql, qr, v);
    this.update(2*node+1, mid+1, r, ql, qr, v);
  }

  private query(node: number, l: number, r: number, i: number): number {
    if (l === r) return this.lazy[node];
    this.push(node);
    const mid = (l + r) >> 1;
    return i <= mid
      ? this.query(2*node, l, mid, i)
      : this.query(2*node+1, mid+1, r, i);
  }

  rangeUpdate(l: number, r: number, v: number): void {
    this.update(1, 0, this.n-1, l, r, v);
  }

  pointQuery(i: number): number {
    const val = this.query(1, 0, this.n-1, i);
    return this.op === 'add' ? this.initial + val : val;
  }
}
