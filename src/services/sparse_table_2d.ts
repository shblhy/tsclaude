/**
 * SparseTable2D - 2D sparse table for O(1) range queries on immutable 2D arrays.
 * Supports idempotent operations like min, max, gcd.
 * Build: O(n*m*log(n)*log(m)), Query: O(1).
 */

export class SparseTable2D {
  private readonly table: number[][][][];
  private readonly logR: number[];
  private readonly logC: number[];
  private readonly rows: number;
  private readonly cols: number;
  private readonly op: (a: number, b: number) => number;

  constructor(grid: number[][], op: (a: number, b: number) => number) {
    this.rows = grid.length;
    this.cols = grid[0]?.length ?? 0;
    this.op = op;

    const LOG = (n: number) => Math.max(0, Math.floor(Math.log2(n)));
    const kR = LOG(this.rows) + 1;
    const kC = LOG(this.cols) + 1;

    // Precompute log table
    this.logR = new Array(this.rows + 1).fill(0);
    this.logC = new Array(this.cols + 1).fill(0);
    for (let i = 2; i <= this.rows; i++) this.logR[i] = this.logR[i >> 1] + 1;
    for (let i = 2; i <= this.cols; i++) this.logC[i] = this.logC[i >> 1] + 1;

    // table[kr][kc][r][c] = op over block [r, r+2^kr) x [c, c+2^kc)
    this.table = Array.from({ length: kR }, () =>
      Array.from({ length: kC }, () =>
        Array.from({ length: this.rows }, () => new Array(this.cols).fill(0))
      )
    );

    // Initialize base case
    for (let r = 0; r < this.rows; r++)
      for (let c = 0; c < this.cols; c++)
        this.table[0][0][r][c] = grid[r][c];

    // Fill column dimension first
    for (let kc = 1; kc < kC; kc++) {
      const len = 1 << kc;
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c + len <= this.cols; c++) {
          this.table[0][kc][r][c] = op(
            this.table[0][kc - 1][r][c],
            this.table[0][kc - 1][r][c + (len >> 1)]
          );
        }
      }
    }

    // Fill row dimension
    for (let kr = 1; kr < kR; kr++) {
      const lenR = 1 << kr;
      for (let kc = 0; kc < kC; kc++) {
        for (let r = 0; r + lenR <= this.rows; r++) {
          for (let c = 0; c < this.cols; c++) {
            this.table[kr][kc][r][c] = op(
              this.table[kr - 1][kc][r][c],
              this.table[kr - 1][kc][r + (lenR >> 1)][c]
            );
          }
        }
      }
    }
  }

  /** Query op over rectangle [r1..r2] x [c1..c2] inclusive */
  query(r1: number, c1: number, r2: number, c2: number): number {
    const kr = this.logR[r2 - r1 + 1];
    const kc = this.logC[c2 - c1 + 1];
    const lenR = 1 << kr;
    const lenC = 1 << kc;
    return this.op(
      this.op(this.table[kr][kc][r1][c1], this.table[kr][kc][r1][c2 - lenC + 1]),
      this.op(this.table[kr][kc][r2 - lenR + 1][c1], this.table[kr][kc][r2 - lenR + 1][c2 - lenC + 1])
    );
  }
}
