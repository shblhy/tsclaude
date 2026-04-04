/**
 * Kirchhoff's Matrix Tree Theorem
 * Counts the number of spanning trees in an undirected graph.
 * Uses the Laplacian matrix and computes any (n-1)x(n-1) cofactor via Gaussian elimination.
 * Time complexity: O(n^3).
 */

export class KirchhoffMatrixTree {
  private n: number;
  private laplacian: number[][];

  constructor(n: number) {
    this.n = n;
    this.laplacian = Array.from({ length: n }, () => new Array(n).fill(0));
  }

  /**
   * Add an undirected edge between u and v (supports parallel edges).
   */
  addEdge(u: number, v: number): void {
    this.laplacian[u][u]++;
    this.laplacian[v][v]++;
    this.laplacian[u][v]--;
    this.laplacian[v][u]--;
  }

  /**
   * Count spanning trees using the Matrix Tree Theorem.
   * Returns the determinant of any (n-1)x(n-1) cofactor of the Laplacian.
   */
  countSpanningTrees(): number {
    if (this.n <= 1) return 1;

    // Build (n-1)x(n-1) matrix by removing row 0 and col 0
    const m = this.n - 1;
    const mat: number[][] = Array.from({ length: m }, (_, i) =>
      Array.from({ length: m }, (__, j) => this.laplacian[i + 1][j + 1])
    );

    // Gaussian elimination over rationals (avoid floating point issues for small n)
    return Math.round(this.determinant(mat));
  }

  private determinant(mat: number[][]): number {
    const n = mat.length;
    if (n === 0) return 1;
    if (n === 1) return mat[0][0];

    // Copy matrix
    const a: number[][] = mat.map((row) => [...row]);
    let det = 1;
    let sign = 1;

    for (let col = 0; col < n; col++) {
      // Find pivot
      let pivotRow = -1;
      for (let row = col; row < n; row++) {
        if (Math.abs(a[row][col]) > 1e-9) {
          pivotRow = row;
          break;
        }
      }
      if (pivotRow === -1) return 0; // singular matrix

      if (pivotRow !== col) {
        [a[pivotRow], a[col]] = [a[col], a[pivotRow]];
        sign *= -1;
      }

      det *= a[col][col];

      // Eliminate below
      for (let row = col + 1; row < n; row++) {
        const factor = a[row][col] / a[col][col];
        for (let j = col; j < n; j++) {
          a[row][j] -= factor * a[col][j];
        }
      }
    }

    return sign * det;
  }
}
