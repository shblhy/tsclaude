/**
 * MatrixExponentiation - 矩阵快速幂
 * - O(n^3 * log k) 时间复杂度
 * - 支持普通幂和模幂运算
 * - 常用于 Fibonacci、线性递推
 */

type Matrix = number[][];

export class MatrixExponentiation {
  static multiply(a: Matrix, b: Matrix, mod?: number): Matrix {
    const n = a.length;
    const result: Matrix = Array.from({ length: n }, () => new Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < n; k++) {
        if (a[i][k] === 0) continue;
        for (let j = 0; j < n; j++) {
          result[i][j] += a[i][k] * b[k][j];
          if (mod) result[i][j] %= mod;
        }
      }
    }
    return result;
  }

  static power(m: Matrix, exp: number): Matrix {
    const n = m.length;
    let result: Matrix = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
    );
    let base = m.map(row => [...row]);

    while (exp > 0) {
      if (exp & 1) result = MatrixExponentiation.multiply(result, base);
      base = MatrixExponentiation.multiply(base, base);
      exp >>= 1;
    }
    return result;
  }

  static powerMod(m: Matrix, exp: number, mod: number): Matrix {
    const n = m.length;
    let result: Matrix = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
    );
    let base = m.map(row => row.map(v => v % mod));

    while (exp > 0) {
      if (exp & 1) result = MatrixExponentiation.multiply(result, base, mod);
      base = MatrixExponentiation.multiply(base, base, mod);
      exp >>= 1;
    }
    return result;
  }
}
