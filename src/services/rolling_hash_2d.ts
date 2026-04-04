/**
 * RollingHash2D 二维滚动哈希
 * - 对2D数组的子矩阵计算哈希
 * - 支持O(1)子矩阵哈希查询
 */

export class RollingHash2D {
  private h: number[][];
  private rows: number;
  private cols: number;
  private BASE1 = 131;
  private BASE2 = 137;
  private MOD = 1e9 + 7;

  constructor(grid: number[][]) {
    this.rows = grid.length;
    this.cols = grid[0]?.length ?? 0;
    this.h = Array.from({ length: this.rows + 1 }, () => new Array(this.cols + 1).fill(0));
    for (let i = 1; i <= this.rows; i++) {
      for (let j = 1; j <= this.cols; j++) {
        this.h[i][j] = (
          grid[i-1][j-1] * this.BASE1 * this.BASE2 +
          this.h[i-1][j] * this.BASE1 +
          this.h[i][j-1] * this.BASE2 -
          this.h[i-1][j-1] +
          this.MOD * 4
        ) % this.MOD;
      }
    }
  }

  // Hash of subgrid [r1,c1]..[r2,c2] (0-indexed inclusive)
  getHash(r1: number, c1: number, r2: number, c2: number): number {
    return (
      this.h[r2+1][c2+1] -
      this.h[r1][c2+1] -
      this.h[r2+1][c1] +
      this.h[r1][c1] +
      this.MOD * 2
    ) % this.MOD;
  }
}
