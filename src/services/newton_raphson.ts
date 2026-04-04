/**
 * Newton-Raphson Method for Numerical Root Finding
 * Iteratively refines root estimate: x_{n+1} = x_n - f(x_n)/f'(x_n)
 * Achieves quadratic convergence near simple roots.
 */

export function newtonRaphson(
  f: (x: number) => number,
  df: (x: number) => number,
  x0: number,
  tolerance = 1e-10,
  maxIterations = 1000,
): number | null {
  let x = x0;
  for (let i = 0; i < maxIterations; i++) {
    const fx = f(x);
    const dfx = df(x);
    if (Math.abs(dfx) < Number.EPSILON) return null;
    const xNext = x - fx / dfx;
    if (Math.abs(xNext - x) < tolerance) return xNext;
    x = xNext;
  }
  return x;
}

export function newtonRaphsonSqrt(n: number, tolerance = 1e-10): number {
  if (n < 0) throw new Error('Cannot compute sqrt of negative number');
  if (n === 0) return 0;
  const f = (x: number) => x * x - n;
  const df = (x: number) => 2 * x;
  return newtonRaphson(f, df, n / 2, tolerance) ?? Math.sqrt(n);
}

export function newtonRaphsonMultipleRoots(
  f: (x: number) => number,
  df: (x: number) => number,
  startingPoints: number[],
  tolerance = 1e-10,
): number[] {
  const roots: number[] = [];
  for (const x0 of startingPoints) {
    const root = newtonRaphson(f, df, x0, tolerance);
    if (root !== null) {
      const isDuplicate = roots.some(r => Math.abs(r - root) < tolerance * 100);
      if (!isDuplicate) roots.push(root);
    }
  }
  return roots;
}
