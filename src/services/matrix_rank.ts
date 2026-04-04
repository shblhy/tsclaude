// Matrix rank computation using Gaussian elimination
// Supports floating point matrices and GF(2) (mod 2) matrices

const EPS = 1e-9;

// Gaussian elimination, returns rank, modifies matrix in place
export function gaussianElimination(m: number[][]): number {
  const rows = m.length;
  if (rows === 0) return 0;
  const cols = m[0].length;
  let rank = 0;
  let row = 0;

  for (let col = 0; col < cols && row < rows; col++) {
    // Find pivot
    let pivot = -1;
    for (let i = row; i < rows; i++) {
      if (Math.abs(m[i][col]) > EPS) { pivot = i; break; }
    }
    if (pivot === -1) continue;

    // Swap pivot row
    [m[row], m[pivot]] = [m[pivot], m[row]];

    // Scale pivot row
    const scale = m[row][col];
    for (let j = col; j < cols; j++) m[row][j] /= scale;

    // Eliminate column
    for (let i = 0; i < rows; i++) {
      if (i !== row && Math.abs(m[i][col]) > EPS) {
        const factor = m[i][col];
        for (let j = col; j < cols; j++) m[i][j] -= factor * m[row][j];
      }
    }
    row++;
    rank++;
  }
  return rank;
}

export function matrixRank(m: number[][]): number {
  const copy = m.map(r => r.slice());
  return gaussianElimination(copy);
}

// Gaussian elimination over GF(2) (mod 2)
export function matrixRankMod2(m: number[][]): number {
  const rows = m.length;
  if (rows === 0) return 0;
  const cols = m[0].length;
  const mat = m.map(r => r.map(v => ((v % 2) + 2) % 2));
  let rank = 0;
  let row = 0;

  for (let col = 0; col < cols && row < rows; col++) {
    let pivot = -1;
    for (let i = row; i < rows; i++) {
      if (mat[i][col] & 1) { pivot = i; break; }
    }
    if (pivot === -1) continue;
    [mat[row], mat[pivot]] = [mat[pivot], mat[row]];

    for (let i = 0; i < rows; i++) {
      if (i !== row && (mat[i][col] & 1)) {
        for (let j = 0; j < cols; j++) mat[i][j] ^= mat[row][j];
      }
    }
    row++;
    rank++;
  }
  return rank;
}

// Solve augmented matrix [A|b], returns solution vector or null if no unique solution
export function solveLinearSystem(augmented: number[][]): number[] | null {
  const copy = augmented.map(r => r.slice());
  const n = copy.length;
  const m = copy[0].length - 1; // number of variables

  for (let col = 0; col < m; col++) {
    let pivot = -1;
    for (let i = col; i < n; i++) {
      if (Math.abs(copy[i][col]) > EPS) { pivot = i; break; }
    }
    if (pivot === -1) {
      // Check if system is inconsistent
      for (let i = col; i < n; i++) {
        if (Math.abs(copy[i][m]) > EPS) return null;
      }
      continue;
    }
    [copy[col], copy[pivot]] = [copy[pivot], copy[col]];

    const scale = copy[col][col];
    for (let j = col; j <= m; j++) copy[col][j] /= scale;

    for (let i = 0; i < n; i++) {
      if (i !== col && Math.abs(copy[i][col]) > EPS) {
        const f = copy[i][col];
        for (let j = col; j <= m; j++) copy[i][j] -= f * copy[col][j];
      }
    }
  }

  // Check consistency
  for (let i = m; i < n; i++) {
    if (Math.abs(copy[i][m]) > EPS) return null;
  }

  // Extract solution
  const sol = new Array(m).fill(0);
  for (let i = 0; i < m && i < n; i++) sol[i] = copy[i][m];
  return sol;
}
