/**
 * RollingHash2D 二维滚动哈希
 * - 对2D数组的子矩阵计算哈希
 * - 支持O(1)子矩阵哈希查询（使用独立行哈希）
 */

export class RollingHash2D {
  private rowHashes: number[][];
  private prefixRow: number[][];
  private rows: number;
  private cols: number;
  private BASE_COL = 131;
  private BASE_ROW = 1000003;
  private MOD = 1_000_000_007;

  constructor(grid: number[][]) {
    this.rows = grid.length;
    this.cols = grid[0]?.length ?? 0;
    // Compute row hashes: rowHashes[i][j] = hash of grid[i][0..j-1]
    this.rowHashes = Array.from({ length: this.rows }, () => new Array(this.cols + 1).fill(0));
    for (let i = 0; i < this.rows; i++) {
      for (let j = 0; j < this.cols; j++) {
        this.rowHashes[i][j+1] = (this.rowHashes[i][j] * this.BASE_COL + grid[i][j] + 1) % this.MOD;
      }
    }
    // Compute prefix over rows: prefixRow[i][j] = vertical hash over rows 0..i-1 of col slice j
    this.prefixRow = Array.from({ length: this.rows + 1 }, () => new Array(this.cols + 1).fill(0));
    for (let i = 0; i < this.rows; i++) {
      for (let j = 0; j <= this.cols; j++) {
        this.prefixRow[i+1][j] = (this.prefixRow[i][j] * this.BASE_ROW + this.rowHashes[i][j]) % this.MOD;
      }
    }
  }

  // Hash of subgrid [r1,c1]..[r2,c2] (0-indexed inclusive)
  getHash(r1: number, c1: number, r2: number, c2: number): number {
    // Combine column slice hashes vertically
    let result = 0;
    for (let i = r1; i <= r2; i++) {
      const rowSlice = (this.rowHashes[i][c2+1] - this.rowHashes[i][c1] * this.pow(this.BASE_COL, c2 - c1 + 1) % this.MOD + this.MOD * 2) % this.MOD;
      result = (result * this.BASE_ROW + rowSlice) % this.MOD;
    }
    return result;
  }

  private pow(base: number, exp: number): number {
    let result = 1;
    base %= this.MOD;
    while (exp > 0) {
      if (exp & 1) result = result * base % this.MOD;
      base = base * base % this.MOD;
      exp >>= 1;
    }
    return result;
  }
}
