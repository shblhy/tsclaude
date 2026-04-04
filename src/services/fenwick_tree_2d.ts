// 2D Fenwick Tree (Binary Indexed Tree): O(log^2 n) update and prefix sum

export class FenwickTree2D {
  private tree: number[][];
  constructor(private rows: number, private cols: number) {
    this.tree = Array.from({ length: rows + 1 }, () => new Array(cols + 1).fill(0));
  }

  update(r: number, c: number, delta: number): void {
    for (let i = r; i <= this.rows; i += i & -i) {
      for (let j = c; j <= this.cols; j += j & -j) {
        this.tree[i][j] += delta;
      }
    }
  }

  query(r: number, c: number): number {
    let sum = 0;
    for (let i = r; i > 0; i -= i & -i) {
      for (let j = c; j > 0; j -= j & -j) {
        sum += this.tree[i][j];
      }
    }
    return sum;
  }

  rangeQuery(r1: number, c1: number, r2: number, c2: number): number {
    return this.query(r2, c2)
      - this.query(r1 - 1, c2)
      - this.query(r2, c1 - 1)
      + this.query(r1 - 1, c1 - 1);
  }
}
