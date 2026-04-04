/**
 * Gauss-Seidel Iteration - improved variant of Jacobi iteration that uses
 * updated values immediately within the same iteration.
 * Converges faster than Jacobi for diagonally dominant matrices.
 * Each update: x_i^(k+1) = (b_i - sum_{j<i} A_ij*x_j^(k+1) - sum_{j>i} A_ij*x_j^(k)) / A_ii
 * Time: O(n^2) per iteration, Space: O(n)
 */

/**
 * Solve the linear system Ax = b using Gauss-Seidel iteration.
 * @param A - n×n coefficient matrix (should be diagonally dominant)
 * @param b - right-hand side vector of length n
 * @param maxIter - maximum number of iterations
 * @param tol - convergence tolerance (L∞ norm of update)
 * @returns solution vector x
 */
export function gaussSeidel(
  A: number[][],
  b: number[],
  maxIter: number = 1000,
  tol: number = 1e-10
): number[] {
  const n = b.length;
  const x = new Array(n).fill(0);

  for (let iter = 0; iter < maxIter; iter++) {
    let maxDiff = 0;

    for (let i = 0; i < n; i++) {
      let sigma = 0;
      for (let j = 0; j < n; j++) {
        if (j !== i) sigma += A[i][j] * x[j];
      }
      const xNew = (b[i] - sigma) / A[i][i];
      maxDiff = Math.max(maxDiff, Math.abs(xNew - x[i]));
      x[i] = xNew; // Use updated value immediately (key difference from Jacobi)
    }

    if (maxDiff < tol) break;
  }

  return x;
}
