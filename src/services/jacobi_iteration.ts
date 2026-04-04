/**
 * Jacobi Iteration - iterative method for solving linear systems Ax = b.
 * Converges for strictly diagonally dominant matrices.
 * Each iteration: x_i^(k+1) = (b_i - sum_{j≠i} A_ij * x_j^(k)) / A_ii
 * Time: O(n^2) per iteration, Space: O(n)
 */

/**
 * Solve the linear system Ax = b using Jacobi iteration.
 * @param A - n×n coefficient matrix (should be diagonally dominant)
 * @param b - right-hand side vector of length n
 * @param maxIter - maximum number of iterations
 * @param tol - convergence tolerance
 * @returns solution vector x
 */
export function jacobiIteration(
  A: number[][],
  b: number[],
  maxIter: number = 1000,
  tol: number = 1e-10
): number[] {
  const n = b.length;
  let x = new Array(n).fill(0);
  const xNew = new Array(n).fill(0);

  for (let iter = 0; iter < maxIter; iter++) {
    let maxDiff = 0;

    for (let i = 0; i < n; i++) {
      let sigma = 0;
      for (let j = 0; j < n; j++) {
        if (j !== i) sigma += A[i][j] * x[j];
      }
      xNew[i] = (b[i] - sigma) / A[i][i];
      maxDiff = Math.max(maxDiff, Math.abs(xNew[i] - x[i]));
    }

    // Copy xNew to x
    for (let i = 0; i < n; i++) x[i] = xNew[i];

    if (maxDiff < tol) break;
  }

  return x;
}
