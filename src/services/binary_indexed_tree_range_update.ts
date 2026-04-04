// BIT with range update (difference array) and point query
export class BITRangeUpdate {
  private n: number;
  private diff: number[]; // difference array

  constructor(n: number) {
    this.n = n;
    this.diff = new Array(n + 2).fill(0);
  }

  private update(i: number, v: number): void {
    for (; i <= this.n + 1; i += i & (-i)) this.diff[i] += v;
  }

  private query(i: number): number {
    let s = 0;
    for (; i > 0; i -= i & (-i)) s += this.diff[i];
    return s;
  }

  rangeAdd(l: number, r: number, v: number): void {
    this.update(l, v);
    this.update(r + 1, -v);
  }

  pointQuery(i: number): number {
    return this.query(i);
  }

  rangeSum(l: number, r: number): number {
    let sum = 0;
    for (let i = l; i <= r; i++) sum += this.pointQuery(i);
    return sum;
  }
}
