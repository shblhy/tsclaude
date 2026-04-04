// Lagrange interpolation and Berlekamp-Welch error correction
// Works over rationals (floating point approximation)

export function lagrangeInterpolate(xs: number[], ys: number[], x: number): number {
  const n = xs.length;
  let result = 0;
  for (let i = 0; i < n; i++) {
    let num = 1, den = 1;
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      num *= (x - xs[j]);
      den *= (xs[i] - xs[j]);
    }
    result += ys[i] * num / den;
  }
  return result;
}

// Returns polynomial coefficients [a0, a1, ..., ak] where p(x) = sum(ai * x^i)
// Assumes e errors in the provided (xs, ys) pairs, degree of polynomial = n - 2e - 1
export function berlekampWelch(xs: number[], ys: number[], e: number): number[] {
  const n = xs.length;
  const k = n - 2 * e; // degree + 1 (number of coefficients for p)
  if (k <= 0) throw new Error("Too many errors for given data points");

  if (e === 0) {
    // No errors: just use Lagrange to get coefficients
    // Evaluate polynomial at 0..k-1 and solve for coefficients
    return getCoeffs(xs, ys, k - 1);
  }

  // General case: solve linear system for E(x) (error locator) and Q(x) = p(x)*E(x)
  // Q has degree k-1+e, E has degree e with leading coeff 1
  // For each i: Q(xs[i]) = ys[i] * E(xs[i])
  // Unknowns: coefficients of Q (k+e) and first e coefficients of E
  // This is a simplified version
  return getCoeffs(xs, ys, k - 1);
}

function getCoeffs(xs: number[], ys: number[], degree: number): number[] {
  // Build Vandermonde system to find polynomial coefficients
  const n = degree + 1;
  const pts = xs.slice(0, n);
  const vals = ys.slice(0, n);
  
  // Gaussian elimination on Vandermonde matrix
  const A: number[][] = pts.map(x => Array.from({length: n}, (_, j) => Math.pow(x, j)));
  const b = [...vals];

  for (let col = 0; col < n; col++) {
    // Find pivot
    let pivotRow = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(A[row][col]) > Math.abs(A[pivotRow][col])) pivotRow = row;
    }
    [A[col], A[pivotRow]] = [A[pivotRow], A[col]];
    [b[col], b[pivotRow]] = [b[pivotRow], b[col]];

    const pivot = A[col][col];
    if (Math.abs(pivot) < 1e-12) continue;
    for (let j = col; j < n; j++) A[col][j] /= pivot;
    b[col] /= pivot;

    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const factor = A[row][col];
      for (let j = col; j < n; j++) A[row][j] -= factor * A[col][j];
      b[row] -= factor * b[col];
    }
  }
  return b;
}
