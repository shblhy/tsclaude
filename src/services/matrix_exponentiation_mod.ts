/**
 * Matrix Exponentiation with Modular Arithmetic.
 * Computes M^n mod p in O(k^3 * log n) where k is matrix dimension.
 * Useful for computing linear recurrences (Fibonacci, etc.) modulo a prime.
 */

export type Matrix = bigint[][];

export function matMul(A: Matrix, B: Matrix, mod: bigint): Matrix {
  const n = A.length;
  const m = B[0].length;
  const p = B.length;
  const C: Matrix = Array.from({ length: n }, () => new Array(m).fill(0n));
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < p; k++) {
      if (A[i][k] === 0n) continue;
      for (let j = 0; j < m; j++) {
        C[i][j] = (C[i][j] + A[i][k] * B[k][j]) % mod;
      }
    }
  }
  return C;
}

export function matPow(M: Matrix, exp: bigint, mod: bigint): Matrix {
  const n = M.length;
  // Identity matrix
  let result: Matrix = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1n : 0n))
  );
  let base = M.map(row => row.map(v => v % mod));
  let e = exp;
  while (e > 0n) {
    if (e % 2n === 1n) result = matMul(result, base, mod);
    base = matMul(base, base, mod);
    e /= 2n;
  }
  return result;
}

/**
 * Compute nth Fibonacci number modulo mod using matrix exponentiation.
 * F(0)=0, F(1)=1, F(2)=1, ...
 */
export function fibMod(n: bigint, mod: bigint): bigint {
  if (n === 0n) return 0n;
  // [[1,1],[1,0]]^n = [[F(n+1), F(n)],[F(n), F(n-1)]]
  const M: Matrix = [[1n, 1n], [1n, 0n]];
  const result = matPow(M, n, mod);
  return result[1][0];
}
