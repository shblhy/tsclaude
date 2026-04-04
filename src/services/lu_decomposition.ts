/**
 * LU Decomposition with partial pivoting.
 * Decomposes A = P * L * U where:
 *   P = permutation matrix
 *   L = lower triangular with 1s on diagonal
 *   U = upper triangular
 * Used for solving linear systems, computing determinants, and inverses.
 */

export interface LUResult {
  L: number[][];
  U: number[][];
  P: number[]; // permutation array: P[i] = row j means row i was swapped with row j
  sign: number; // +1 or -1 based on number of row swaps
}

/**
 * Perform LU decomposition with partial pivoting.
 */
export function luDecompose(A: number[][]): LUResult {
  const n = A.length;
  const L: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
  );
  const U: number[][] = A.map(row => [...row]);
  const P: number[] = Array.from({ length: n }, (_, i) => i);
  let sign = 1;

  for (let col = 0; col < n; col++) {
    // Find pivot
    let maxVal = Math.abs(U[col][col]);
    let maxRow = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(U[row][col]) > maxVal) {
        maxVal = Math.abs(U[row][col]);
        maxRow = row;
      }
    }
    if (maxRow !== col) {
      // Swap rows in U and P
      [U[col], U[maxRow]] = [U[maxRow], U[col]];
      [P[col], P[maxRow]] = [P[maxRow], P[col]];
      sign = -sign;
      // Swap already-computed L entries
      for (let k = 0; k < col; k++) {
        [L[col][k], L[maxRow][k]] = [L[maxRow][k], L[col][k]];
      }
    }
    if (Math.abs(U[col][col]) < 1e-12) continue; // singular
    for (let row = col + 1; row < n; row++) {
      const factor = U[row][col] / U[col][col];
      L[row][col] = factor;
      for (let k = col; k < n; k++) {
        U[row][k] -= factor * U[col][k];
      }
    }
  }
  return { L, U, P, sign };
}

/**
 * Solve Ax = b using LU decomposition.
 */
export function luSolve(A: number[][], b: number[]): number[] {
  const n = A.length;
  const { L, U, P } = luDecompose(A);

  // Apply permutation to b
  const pb = P.map(i => b[i]);

  // Forward substitution: L * y = pb
  const y = new Array<number>(n).fill(0);
  for (let i = 0; i < n; i++) {
    y[i] = pb[i];
    for (let j = 0; j < i; j++) y[i] -= L[i][j] * y[j];
  }

  // Back substitution: U * x = y
  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    x[i] = y[i];
    for (let j = i + 1; j < n; j++) x[i] -= U[i][j] * x[j];
    if (Math.abs(U[i][i]) > 1e-12) x[i] /= U[i][i];
  }
  return x;
}

/**
 * Compute determinant using LU decomposition.
 */
export function luDeterminant(A: number[][]): number {
  const { U, sign } = luDecompose(A);
  let det = sign;
  for (let i = 0; i < U.length; i++) det *= U[i][i];
  return det;
}

/**
 * Compute matrix inverse using LU decomposition.
 */
export function luInverse(A: number[][]): number[][] {
  const n = A.length;
  const inv: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  const e = new Array<number>(n).fill(0);
  for (let col = 0; col < n; col++) {
    e.fill(0);
    e[col] = 1;
    const x = luSolve(A, [...e]);
    for (let row = 0; row < n; row++) inv[row][col] = x[row];
  }
  return inv;
}
