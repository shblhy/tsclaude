/**
 * Nash Equilibrium computation for 2-player zero-sum matrix games.
 * Uses linear programming via simplex-style support enumeration.
 */

export interface NashResult {
  rowStrategy: number[];
  colStrategy: number[];
  value: number;
}

/** Find mixed Nash equilibrium for zero-sum game with payoff matrix A (row player). */
export function findMixedNash(A: number[][]): NashResult {
  const m = A.length;
  const n = A[0].length;

  // For zero-sum game, use linear programming approach
  // Row player maximizes, col player minimizes
  // Enumerate support pairs and find Nash
  
  // First try pure strategy NE
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      if (isPureNE(A, i, j)) {
        const rowStrategy = Array(m).fill(0);
        const colStrategy = Array(n).fill(0);
        rowStrategy[i] = 1;
        colStrategy[j] = 1;
        return { rowStrategy, colStrategy, value: A[i][j] };
      }
    }
  }

  // Try full support mixed NE via linear algebra
  // For each subset of row/col strategies, solve indifference conditions
  const result = solveFullSupport(A, m, n);
  if (result) return result;

  // Fall back to support enumeration
  return supportEnumeration(A, m, n);
}

function isPureNE(A: number[][], r: number, c: number): boolean {
  const m = A.length;
  const n = A[0].length;
  // Row player: A[r][c] >= A[i][c] for all i
  for (let i = 0; i < m; i++) {
    if (A[i][c] > A[r][c]) return false;
  }
  // Col player (minimizer): A[r][c] <= A[r][j] for all j
  for (let j = 0; j < n; j++) {
    if (A[r][j] < A[r][c]) return false;
  }
  return true;
}

function solveFullSupport(A: number[][], m: number, n: number): NashResult | null {
  if (m !== n) return null;
  
  // Solve: A^T * q = v*1, sum(q)=1, q>=0
  // For full support: indifference of row player means A*p has equal entries
  // Solve (m+1) x (m+1) system for col strategy
  const p = solveIndifference(A, m, n);
  if (!p) return null;

  const AT = transpose(A);
  const q = solveIndifference(AT, n, m);
  if (!q) return null;

  const v = computeValue(A, q, p);
  return { rowStrategy: q, colStrategy: p, value: v };
}

function solveIndifference(A: number[][], m: number, n: number): number[] | null {
  // Solve: for each row i, sum_j A[i][j]*x[j] = v (indifference)
  // sum x[j] = 1
  // Build augmented system: [A | -1; 1..1 | 0] * [x; v] = [0; 1]
  const size = n + 1;
  const mat: number[][] = [];
  const rhs: number[] = [];
  
  for (let i = 0; i < m && i < n; i++) {
    const row = [...A[i], -1];
    mat.push(row);
    rhs.push(0);
  }
  mat.push([...Array(n).fill(1), 0]);
  rhs.push(1);

  // Pad to square if needed
  while (mat.length < size) {
    mat.push(Array(size).fill(0));
    rhs.push(0);
  }

  const sol = gaussianElimination(mat.slice(0, size), rhs.slice(0, size));
  if (!sol) return null;
  
  const x = sol.slice(0, n);
  if (x.some((v) => v < -1e-9)) return null;
  const sum = x.reduce((a, b) => a + b, 0);
  return x.map((v) => v / sum);
}

function gaussianElimination(A: number[][], b: number[]): number[] | null {
  const n = A.length;
  const mat = A.map((row, i) => [...row, b[i]]);
  
  for (let col = 0; col < n; col++) {
    let pivot = -1;
    for (let row = col; row < n; row++) {
      if (Math.abs(mat[row][col]) > 1e-12) { pivot = row; break; }
    }
    if (pivot < 0) return null;
    [mat[col], mat[pivot]] = [mat[pivot], mat[col]];
    const scale = mat[col][col];
    for (let j = col; j <= n; j++) mat[col][j] /= scale;
    for (let row = 0; row < n; row++) {
      if (row !== col && Math.abs(mat[row][col]) > 1e-12) {
        const f = mat[row][col];
        for (let j = col; j <= n; j++) mat[row][j] -= f * mat[col][j];
      }
    }
  }
  return mat.map((row) => row[n]);
}

function transpose(A: number[][]): number[][] {
  return A[0].map((_, j) => A.map((row) => row[j]));
}

function computeValue(A: number[][], rowP: number[], colP: number[]): number {
  let v = 0;
  for (let i = 0; i < A.length; i++) {
    for (let j = 0; j < A[0].length; j++) {
      v += rowP[i] * A[i][j] * colP[j];
    }
  }
  return v;
}

function supportEnumeration(A: number[][], m: number, n: number): NashResult {
  // Try all support subsets up to size 3
  for (let rs = 1; rs <= Math.min(m, 3); rs++) {
    for (let cs = 1; cs <= Math.min(n, 3); cs++) {
      const rowSubsets = subsets(m, rs);
      const colSubsets = subsets(n, cs);
      for (const rowSub of rowSubsets) {
        for (const colSub of colSubsets) {
          const result = trySupport(A, rowSub, colSub, m, n);
          if (result) return result;
        }
      }
    }
  }
  // Fallback: uniform
  return {
    rowStrategy: Array(m).fill(1 / m),
    colStrategy: Array(n).fill(1 / n),
    value: 0,
  };
}

function subsets(n: number, k: number): number[][] {
  if (k === 0) return [[]];
  if (k > n) return [];
  const result: number[][] = [];
  function helper(start: number, current: number[]) {
    if (current.length === k) { result.push([...current]); return; }
    for (let i = start; i < n; i++) {
      current.push(i);
      helper(i + 1, current);
      current.pop();
    }
  }
  helper(0, []);
  return result;
}

function trySupport(
  A: number[][],
  rowSub: number[],
  colSub: number[],
  m: number,
  n: number
): NashResult | null {
  const rs = rowSub.length;
  const cs = colSub.length;
  
  // Col player indifferent over rowSub: for each pair in rowSub, equal utility
  // Build col strategy on colSub
  if (cs > 1) {
    const subA = rowSub.map((i) => colSub.map((j) => A[i][j]));
    // Each row must give equal value: subA[k]*q = v for k in rowSub
    // solve indifference
    const colP_sub = solveIndifference(subA, rs, cs);
    if (!colP_sub) return null;
    const colP = Array(n).fill(0);
    colSub.forEach((j, idx) => (colP[j] = colP_sub[idx]));

    // Row player indifferent over colSub
    const subAT = colSub.map((j) => rowSub.map((i) => A[i][j]));
    const rowP_sub = solveIndifference(subAT, cs, rs);
    if (!rowP_sub) return null;
    const rowP = Array(m).fill(0);
    rowSub.forEach((i, idx) => (rowP[i] = rowP_sub[idx]));

    const v = computeValue(A, rowP, colP);
    return { rowStrategy: rowP, colStrategy: colP, value: v };
  }
  return null;
}

/** Iterative dominance elimination for 2-player general-sum game. */
export function dominanceElimination(
  A: number[][],
  B: number[][]
): { rowKept: number[]; colKept: number[] } {
  let rowKept = A.map((_, i) => i);
  let colKept = A[0].map((_, j) => j);
  
  let changed = true;
  while (changed) {
    changed = false;
    
    // Remove strictly dominated row strategies
    const newRowKept = rowKept.filter((r) => {
      return !rowKept.some((r2) => {
        if (r2 === r) return false;
        return colKept.every((c) => A[r2][c] > A[r][c]);
      });
    });
    if (newRowKept.length < rowKept.length) { rowKept = newRowKept; changed = true; }
    
    // Remove strictly dominated col strategies
    const newColKept = colKept.filter((c) => {
      return !colKept.some((c2) => {
        if (c2 === c) return false;
        return rowKept.every((r) => B[r][c2] > B[r][c]);
      });
    });
    if (newColKept.length < colKept.length) { colKept = newColKept; changed = true; }
  }
  
  return { rowKept, colKept };
}
