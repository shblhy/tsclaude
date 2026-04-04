/**
 * LinearProgrammingSimplex - Simplex method for LP maximization.
 * Maximizes c·x subject to Ax <= b, x >= 0.
 * Uses the revised simplex method with full tableau.
 */

const EPS = 1e-9;

/** Simplex maximization: max c·x s.t. Ax <= b, x >= 0 */
export function simplexMaximize(
  c: number[],
  A: number[][],
  b: number[]
): { value: number; x: number[] } {
  const m = A.length; // constraints
  const n = c.length; // variables
  // Tableau: m+1 rows x (n+m+1) cols
  // Rows 0..m-1: constraints, Row m: objective
  // Cols 0..n-1: original vars, n..n+m-1: slack vars, last: rhs
  const tab: number[][] = [];
  for (let i = 0; i < m; i++) {
    const row = new Array(n + m + 1).fill(0);
    for (let j = 0; j < n; j++) row[j] = A[i][j];
    row[n + i] = 1;
    row[n + m] = b[i];
    tab.push(row);
  }
  // Objective row (negated for maximization)
  const objRow = new Array(n + m + 1).fill(0);
  for (let j = 0; j < n; j++) objRow[j] = -c[j];
  tab.push(objRow);

  // Basis: initially slack variables n..n+m-1
  const basis = Array.from({ length: m }, (_, i) => n + i);

  const pivot = (row: number, col: number) => {
    const piv = tab[row][col];
    for (let j = 0; j <= n + m; j++) tab[row][j] /= piv;
    for (let i = 0; i <= m; i++) {
      if (i === row) continue;
      const factor = tab[i][col];
      for (let j = 0; j <= n + m; j++) {
        tab[i][j] -= factor * tab[row][j];
      }
    }
    basis[row] = col;
  };

  // Simplex iterations
  for (let iter = 0; iter < 1000; iter++) {
    // Find most negative reduced cost
    let col = -1;
    let minVal = -EPS;
    for (let j = 0; j < n + m; j++) {
      if (tab[m][j] < minVal) { minVal = tab[m][j]; col = j; }
    }
    if (col === -1) break; // optimal

    // Find leaving variable (minimum ratio test)
    let row = -1;
    let minRatio = Infinity;
    for (let i = 0; i < m; i++) {
      if (tab[i][col] > EPS) {
        const ratio = tab[i][n + m] / tab[i][col];
        if (ratio < minRatio - EPS) { minRatio = ratio; row = i; }
      }
    }
    if (row === -1) break; // unbounded
    pivot(row, col);
  }

  // Extract solution
  const x = new Array(n).fill(0);
  for (let i = 0; i < m; i++) {
    if (basis[i] < n) x[basis[i]] = tab[i][n + m];
  }
  return { value: tab[m][n + m], x };
}
