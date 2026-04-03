/**
 * MatrixOperations - 矩阵运算工具
 *
 * 支持：
 * - 矩阵加法、乘法、转置
 * - 标量乘法
 * - 行列式计算
 * - 单位矩阵生成
 */

export type Matrix = number[][];

export class MatrixOperations {
  /** 矩阵加法 */
  static add(a: Matrix, b: Matrix): Matrix {
    if (a.length !== b.length || a[0].length !== b[0].length) {
      throw new Error("Dimension mismatch for matrix addition");
    }
    return a.map((row, i) => row.map((val, j) => val + b[i][j]));
  }

  /** 矩阵乘法 */
  static multiply(a: Matrix, b: Matrix): Matrix {
    const aRows = a.length;
    const aCols = a[0].length;
    const bCols = b[0].length;
    if (aCols !== b.length) {
      throw new Error("Dimension mismatch for matrix multiplication");
    }
    return Array.from({ length: aRows }, (_, i) =>
      Array.from({ length: bCols }, (_, j) =>
        a[i].reduce((sum, _, k) => sum + a[i][k] * b[k][j], 0)
      )
    );
  }

  /** 矩阵转置 */
  static transpose(a: Matrix): Matrix {
    const rows = a.length;
    const cols = a[0].length;
    return Array.from({ length: cols }, (_, j) =>
      Array.from({ length: rows }, (_, i) => a[i][j])
    );
  }

  /** 标量乘法 */
  static scale(a: Matrix, scalar: number): Matrix {
    return a.map(row => row.map(val => val * scalar));
  }

  /** 行列式（递归展开） */
  static determinant(a: Matrix): number {
    const n = a.length;
    if (n !== a[0].length) throw new Error("Matrix must be square");
    if (n === 1) return a[0][0];
    if (n === 2) return a[0][0] * a[1][1] - a[0][1] * a[1][0];
    return a[0].reduce((det, val, j) => {
      const minor = a.slice(1).map(row => [...row.slice(0, j), ...row.slice(j + 1)]);
      return det + val * (j % 2 === 0 ? 1 : -1) * MatrixOperations.determinant(minor);
    }, 0);
  }

  /** 生成 n×n 单位矩阵 */
  static identity(n: number): Matrix {
    return Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
    );
  }
}
