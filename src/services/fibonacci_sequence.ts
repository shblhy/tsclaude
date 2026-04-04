/** Fibonacci sequence generators: standard, Lucas, generalized, and modular BigInt variant */

/** Returns first n Fibonacci numbers starting with F(0)=0, F(1)=1 */
export function fibonacciSequence(n: number): number[] {
  if (n <= 0) return [];
  const seq = [0];
  if (n === 1) return seq;
  seq.push(1);
  for (let i = 2; i < n; i++) seq.push(seq[i-1] + seq[i-2]);
  return seq;
}

/** Returns first n Lucas numbers: L(0)=2, L(1)=1, L(n)=L(n-1)+L(n-2) */
export function lucasSequence(n: number): number[] {
  if (n <= 0) return [];
  const seq = [2];
  if (n === 1) return seq;
  seq.push(1);
  for (let i = 2; i < n; i++) seq.push(seq[i-1] + seq[i-2]);
  return seq;
}

/** Returns first n terms of generalized Fibonacci with seeds a, b */
export function generalizedFibonacci(a: number, b: number, n: number): number[] {
  if (n <= 0) return [];
  const seq = [a];
  if (n === 1) return seq;
  seq.push(b);
  for (let i = 2; i < n; i++) seq.push(seq[i-1] + seq[i-2]);
  return seq;
}

/** Compute F(n) mod m using BigInt matrix exponentiation in O(log n) */
export function fibonacciMod(n: bigint, m: bigint): bigint {
  if (n === 0n) return 0n;
  if (n === 1n) return 1n % m;

  type Mat = [bigint, bigint, bigint, bigint]; // [a,b;c,d]

  function matMul(A: Mat, B: Mat): Mat {
    return [
      (A[0]*B[0] + A[1]*B[2]) % m,
      (A[0]*B[1] + A[1]*B[3]) % m,
      (A[2]*B[0] + A[3]*B[2]) % m,
      (A[2]*B[1] + A[3]*B[3]) % m,
    ];
  }

  function matPow(M: Mat, p: bigint): Mat {
    let result: Mat = [1n, 0n, 0n, 1n]; // identity
    while (p > 0n) {
      if (p & 1n) result = matMul(result, M);
      M = matMul(M, M);
      p >>= 1n;
    }
    return result;
  }

  const base: Mat = [1n, 1n, 1n, 0n];
  const res = matPow(base, n);
  return res[1]; // F(n)
}
