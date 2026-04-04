export interface NMOptions {
  maxIterations: number;
  tolerance: number;
  alpha?: number;  // reflection  (default 1)
  gamma?: number;  // expansion   (default 2)
  rho?: number;    // contraction (default 0.5)
  sigma?: number;  // shrink      (default 0.5)
}

export interface NMResult {
  x: number[];
  fval: number;
  iterations: number;
  converged: boolean;
}

/**
 * Nelder-Mead simplex method for derivative-free nonlinear optimization.
 * Maintains a simplex of n+1 points, iteratively reflecting/expanding/contracting.
 */
export class NelderMead {
  private readonly alpha: number;
  private readonly gamma: number;
  private readonly rho: number;
  private readonly sigma: number;

  constructor(private readonly opts: NMOptions) {
    this.alpha = opts.alpha ?? 1;
    this.gamma = opts.gamma ?? 2;
    this.rho = opts.rho ?? 0.5;
    this.sigma = opts.sigma ?? 0.5;
  }

  minimize(initial: number[], f: (x: number[]) => number): NMResult {
    const n = initial.length;
    const add = (a: number[], b: number[]) => a.map((v, i) => v + b[i]);
    const sub = (a: number[], b: number[]) => a.map((v, i) => v - b[i]);
    const scale = (a: number[], s: number) => a.map(v => v * s);
    const centroid = (pts: number[][]) =>
      pts.reduce((acc, p) => add(acc, p), new Array(n).fill(0)).map(v => v / pts.length);

    // Build initial simplex
    const simplex: number[][] = [initial];
    for (let i = 0; i < n; i++) {
      const pt = [...initial];
      pt[i] += pt[i] !== 0 ? 0.05 * Math.abs(pt[i]) : 0.00025;
      simplex.push(pt);
    }
    let fvals = simplex.map(p => f(p));
    let iter = 0;

    for (iter = 0; iter < this.opts.maxIterations; iter++) {
      // Sort by function value
      const order = fvals.map((v, i) => ({v, i})).sort((a, b) => a.v - b.v);
      const sorted = order.map(o => simplex[o.i]);
      const sortedF = order.map(o => fvals[o.i]);

      // Check convergence: range of function values
      const range = sortedF[sortedF.length-1] - sortedF[0];
      if (range < this.opts.tolerance) {
        return { x: sorted[0], fval: sortedF[0], iterations: iter, converged: true };
      }

      const best = sorted[0], worst = sorted[n], secondWorst = sorted[n-1];
      const fWorst = sortedF[n];
      const fBest = sortedF[0];

      const c = centroid(sorted.slice(0, n));
      const xr = add(c, scale(sub(c, worst), this.alpha));
      const fr = f(xr);

      let replaced = false;
      if (fr < fBest) {
        const xe = add(c, scale(sub(xr, c), this.gamma));
        const fe = f(xe);
        sorted[n] = fe < fr ? xe : xr;
        sortedF[n] = fe < fr ? fe : fr;
        replaced = true;
      } else if (fr < f(secondWorst)) {
        sorted[n] = xr; sortedF[n] = fr; replaced = true;
      }

      if (!replaced) {
        const xc = fr < fWorst
          ? add(c, scale(sub(xr, c), this.rho))
          : add(c, scale(sub(worst, c), this.rho));
        const fc = f(xc);
        if (fc < (fr < fWorst ? fr : fWorst)) {
          sorted[n] = xc; sortedF[n] = fc;
        } else {
          // Shrink
          for (let i = 1; i <= n; i++) {
            sorted[i] = add(best, scale(sub(sorted[i], best), this.sigma));
            sortedF[i] = f(sorted[i]);
          }
        }
      }

      for (let i = 0; i <= n; i++) {
        simplex[i] = sorted[i];
        fvals[i] = sortedF[i];
      }
    }

    // Return best found
    const bestIdx = fvals.indexOf(Math.min(...fvals));
    return { x: simplex[bestIdx], fval: fvals[bestIdx], iterations: iter, converged: false };
  }
}
