/**
 * 2D Binary Indexed Tree (Fenwick Tree)
 * Supports point updates and 2D prefix sum queries in O(log(n) * log(m)).
 * Uses 1-based indexing.
 */

export class BinaryIndexedTree2D {
  private rows: number;
  private cols: number;
  private tree: number[][];

  constructor(rows: number, cols: number) {
    this.rows = rows;
    this.cols = cols;
    this.tree = Array.from({ length: rows + 1 }, () =>
      new Array(cols + 1).fill(0)
    );
  }

  /**
   * Add val to position (r, c). 1-based indexing.
   */
  update(r: number, c: number, val: number): void {
    for (let i = r; i <= this.rows; i += i & -i) {
      for (let j = c; j <= this.cols; j += j & -j) {
        this.tree[i][j] += val;
      }
    }
  }

  /**
   * Query prefix sum from (1,1) to (r,c). 1-based indexing.
   */
  query(r: number, c: number): number {
    let sum = 0;
    for (let i = r; i > 0; i -= i & -i) {
      for (let j = c; j > 0; j -= j & -j) {
        sum += this.tree[i][j];
      }
    }
    return sum;
  }

  /**
   * Query sum of rectangle from (r1,c1) to (r2,c2). 1-based indexing.
   */
  rangeQuery(r1: number, c1: number, r2: number, c2: number): number {
    return (
      this.query(r2, c2) -
      this.query(r1 - 1, c2) -
      this.query(r2, c1 - 1) +
      this.query(r1 - 1, c1 - 1)
    );
  }
}
