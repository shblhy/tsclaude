// Linear Recurrence utilities
// 1. findLinearRecurrence: Berlekamp-Massey over reals to find minimal characteristic polynomial
// 2. nthTermLinearRecurrence: Compute a[n] given coefficients and initial values (Kitamasa / matrix exponentiation)

/**
 * Berlekamp-Massey algorithm (over reals, floating point).
 * Given a sequence, find the shortest linear recurrence
 * a[n] = c[0]*a[n-1] + c[1]*a[n-2] + ... + c[k-1]*a[n-k]
 * Returns coefficients [c[0], ..., c[k-1]].
 */
export function findLinearRecurrence(seq: number[]): number[] {
  const n = seq.length;
  let C: number[] = [1]; // current LFSR polynomial
  let B: number[] = [1]; // previous polynomial
  let L = 0;
  let m = 1;
  let b = 1.0;

  for (let i = 0; i < n; i++) {
    // Compute discrepancy
    let d = seq[i];
    for (let j = 1; j <= L; j++) {
      d += C[j] * seq[i - j];
    }
    if (Math.abs(d) < 1e-12) {
      m++;
      continue;
    }
    const T = [...C];
    const coef = -d / b;
    // C = C + coef * x^m * B
    while (C.length < B.length + m) C.push(0);
    for (let j = 0; j < B.length; j++) {
      C[j + m] = (C[j + m] ?? 0) + coef * B[j];
    }
    if (2 * L <= i) {
      L = i + 1 - L;
      B = T;
      b = d;
      m = 1;
    } else {
      m++;
    }
  }
  // Return coefficients c[0..L-1] where a[n] = sum c[i]*a[n-1-i]
  const result: number[] = [];
  for (let i = 1; i <= L; i++) {
    result.push(-C[i]);
  }
  return result;
}

// Matrix multiplication (for matrix exponentiation)
function matMul(A: number[][], B: number[][], mod?: number): number[][] {
  const n = A.length;
  const C: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++)
    for (let k = 0; k < n; k++)
      if (A[i][k] !== 0)
        for (let j = 0; j < n; j++) {
          C[i][j] += A[i][k] * B[k][j];
          if (mod) C[i][j] %= mod;
        }
  return C;
}

function matPow(M: number[][], exp: number): number[][] {
  let result = M.map((r, i) => r.map((_, j) => (i === j ? 1 : 0))); // identity
  let base = M.map((r) => [...r]);
  while (exp > 0) {
    if (exp & 1) result = matMul(result, base);
    base = matMul(base, base);
    exp >>= 1;
  }
  return result;
}

/**
 * Compute the n-th term of a linear recurrence via matrix exponentiation.
 * coeffs[i] is the coefficient for a[n-1-i] (i.e. a[n] = sum coeffs[i]*a[n-1-i]).
 * init[i] = a[i].
 * O(k^3 log n) time.
 */
export function nthTermLinearRecurrence(
  coeffs: number[],
  init: number[],
  n: number
): number {
  const k = coeffs.length;
  if (n < k) return init[n];

  // Companion matrix:
  // [c0 c1 ... c_{k-1}]
  // [1  0  ... 0      ]
  // [0  1  ... 0      ]
  // ...
  const M: number[][] = Array.from({ length: k }, () => new Array(k).fill(0));
  for (let j = 0; j < k; j++) M[0][j] = coeffs[j];
  for (let i = 1; i < k; i++) M[i][i - 1] = 1;

  const Mn = matPow(M, n - k + 1);
  // State vector: [a[k-1], a[k-2], ..., a[0]]
  let result = 0;
  for (let j = 0; j < k; j++) {
    result += Mn[0][j] * init[k - 1 - j];
  }
  return result;
}
