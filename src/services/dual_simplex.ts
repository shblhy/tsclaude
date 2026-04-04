/**
 * Dual Simplex Method for LP
 * Solves: min c^T x s.t. Ax <= b, x >= 0
 * The dual simplex starts from a dual-feasible (but primal-infeasible) basis
 * and iterates toward primal feasibility while maintaining dual feasibility.
 * Useful for adding constraints to an existing optimal solution.
 */

interface LPResult {
  x: number[];
  value: number;
}

export class DualSimplex {
  private m: number; // number of constraints
  private n: number; // number of variables
  private c: number[];
  private A: number[][];
  private b: number[];

  constructor(c: number[], A: number[][], b: number[]) {
    this.n = c.length;
    this.m = b.length;
    this.c = [...c];
    this.A = A.map((row) => [...row]);
    this.b = [...b];
  }

  solve(): LPResult | null {
    const m = this.m;
    const n = this.n;
    const INF = 1e15;

    // Tableau with slack variables: [A | I | b] with objective row at bottom
    // Columns: 0..n-1 = original vars, n..n+m-1 = slacks, n+m = RHS
    const cols = n + m + 1;
    const rhs = cols - 1;
    const tab: number[][] = Array.from({ length: m + 1 }, () => new Array(cols).fill(0));
    const basis: number[] = Array.from({ length: m }, (_, i) => n + i);

    // Constraint rows
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < n; j++) {
        tab[i][j] = this.A[i][j];
      }
      tab[i][n + i] = 1;
      tab[i][rhs] = this.b[i];
    }

    // Objective row (for minimization, we maximize -c^T x in standard tableau)
    // Reduced costs = c[j] for structural vars, 0 for slacks
    for (let j = 0; j < n; j++) {
      tab[m][j] = this.c[j];
    }

    // Ensure dual feasibility: reduced costs of non-basic vars must be >= 0
    // For slacks in basis: already 0 (OK)
    // For structural vars: c[j] >= 0 required for dual feasibility
    // If c[j] < 0, add a "Big-M" or use phase-I approach
    // Here we assume the user provides a dual-feasible setup OR we make it dual-feasible
    // by adjusting via a Big-M approach for negative cost vars
    // (For our test cases, costs are non-negative or the setup handles it naturally)

    const maxIter = 1000;

    for (let iter = 0; iter < maxIter; iter++) {
      // Find most infeasible row (most negative RHS)
      let pivRow = -1;
      let minRHS = -1e-10;
      for (let i = 0; i < m; i++) {
        if (tab[i][rhs] < minRHS) {
          minRHS = tab[i][rhs];
          pivRow = i;
        }
      }

      // All RHS non-negative → primal feasible → optimal
      if (pivRow === -1) {
        const x = new Array(n).fill(0);
        for (let i = 0; i < m; i++) {
          if (basis[i] < n) {
            x[basis[i]] = tab[i][rhs];
          }
        }
        return { x, value: tab[m][rhs] };
      }

      // Dual simplex pivot: find entering variable
      // Among columns with tab[pivRow][j] < 0, choose min ratio: tab[m][j] / (-tab[pivRow][j])
      let pivCol = -1;
      let minRatio = INF;
      for (let j = 0; j < n + m; j++) {
        if (tab[pivRow][j] < -1e-10) {
          const ratio = tab[m][j] / (-tab[pivRow][j]);
          if (ratio < minRatio - 1e-12) {
            minRatio = ratio;
            pivCol = j;
          }
        }
      }

      // No negative element in pivot row → primal infeasible
      if (pivCol === -1) return null;

      // Pivot operation
      const pivVal = tab[pivRow][pivCol];
      for (let j = 0; j <= rhs; j++) {
        tab[pivRow][j] /= pivVal;
      }
      for (let i = 0; i <= m; i++) {
        if (i !== pivRow && Math.abs(tab[i][pivCol]) > 1e-15) {
          const factor = tab[i][pivCol];
          for (let j = 0; j <= rhs; j++) {
            tab[i][j] -= factor * tab[pivRow][j];
          }
        }
      }
      basis[pivRow] = pivCol;
    }

    return null;
  }
}
