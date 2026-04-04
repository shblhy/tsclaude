// Interval Tree: augmented BST for overlap queries
interface INode {
  low: number; high: number; maxHigh: number;
  left: INode | null; right: INode | null;
}

export class IntervalTree {
  private root: INode | null = null;

  private maxH(n: INode | null): number { return n ? n.maxHigh : -Infinity; }

  private upd(n: INode): void {
    n.maxHigh = Math.max(n.high, this.maxH(n.left), this.maxH(n.right));
  }

  private ins(n: INode | null, lo: number, hi: number): INode {
    if (!n) return { low: lo, high: hi, maxHigh: hi, left: null, right: null };
    if (lo < n.low || (lo === n.low && hi < n.high)) n.left = this.ins(n.left, lo, hi);
    else n.right = this.ins(n.right, lo, hi);
    this.upd(n);
    return n;
  }

  private overlap(lo1: number, hi1: number, lo2: number, hi2: number): boolean {
    return lo1 <= hi2 && lo2 <= hi1;
  }

  private qry(n: INode | null, lo: number, hi: number, res: [number,number][]): void {
    if (!n || n.maxHigh < lo) return;
    this.qry(n.left, lo, hi, res);
    if (this.overlap(n.low, n.high, lo, hi)) res.push([n.low, n.high]);
    if (n.low <= hi) this.qry(n.right, lo, hi, res);
  }

  insert(low: number, high: number): void { this.root = this.ins(this.root, low, high); }

  query(low: number, high: number): [number, number][] {
    const res: [number, number][] = [];
    this.qry(this.root, low, high, res);
    return res;
  }

  queryPoint(p: number): [number, number][] { return this.query(p, p); }
}
