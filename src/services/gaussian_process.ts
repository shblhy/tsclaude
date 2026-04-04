/**
 * Gaussian Process Regression with RBF (squared exponential) kernel.
 * Provides posterior mean and variance for predictions.
 * Time: O(n^3) fit, O(n) predict.
 */

export interface GPParams {
  lengthScale: number;  // kernel length scale
  signalVar: number;    // signal variance
  noiseVar: number;     // noise variance
}

export interface GPPrediction {
  mean: number;
  variance: number;
  stddev: number;
}

export class GaussianProcess {
  private X: number[] = [];
  private alpha: number[] = [];  // K^{-1} y
  private L: number[][] = [];    // Cholesky factor

  constructor(private params: GPParams) {}

  /** Fit GP to training data. */
  fit(X: number[], y: number[]): void {
    this.X = [...X];
    const n = X.length;
    
    // Build kernel matrix K + noise*I
    const K = this.buildKernelMatrix(X);
    for (let i = 0; i < n; i++) {
      K[i][i] += this.params.noiseVar;
    }
    
    // Cholesky decomposition
    this.L = cholesky(K);
    
    // Solve K * alpha = y
    this.alpha = choleskyBacksolve(this.L, y);
  }

  /** Predict at test point x*. Returns posterior mean and variance. */
  predict(xStar: number): GPPrediction {
    const n = this.X.length;
    
    // k_* = kernel(X, x*)
    const kStar = this.X.map((xi) => this.rbfKernel(xi, xStar));
    
    // Posterior mean: k_*^T * alpha
    const mean = kStar.reduce((sum, k, i) => sum + k * this.alpha[i], 0);
    
    // Posterior variance: k(x*, x*) - k_*^T K^{-1} k_*
    const kStarStar = this.rbfKernel(xStar, xStar);
    
    // Solve L v = k_*
    const v = forwardSubstitute(this.L, kStar);
    const vDotV = v.reduce((sum, vi) => sum + vi * vi, 0);
    
    const variance = Math.max(0, kStarStar + this.params.noiseVar - vDotV);
    
    return { mean, variance, stddev: Math.sqrt(variance) };
  }

  private rbfKernel(x1: number, x2: number): number {
    const diff = x1 - x2;
    return this.params.signalVar * Math.exp(-0.5 * diff * diff / (this.params.lengthScale ** 2));
  }

  private buildKernelMatrix(X: number[]): number[][] {
    const n = X.length;
    return Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => this.rbfKernel(X[i], X[j]))
    );
  }
}

/** Cholesky decomposition: returns lower triangular L such that A = L L^T */
function cholesky(A: number[][]): number[][] {
  const n = A.length;
  const L = Array.from({ length: n }, () => Array(n).fill(0));
  
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = A[i][j];
      for (let k = 0; k < j; k++) {
        sum -= L[i][k] * L[j][k];
      }
      if (i === j) {
        L[i][j] = Math.sqrt(Math.max(sum, 1e-12));
      } else {
        L[i][j] = sum / L[j][j];
      }
    }
  }
  return L;
}

/** Solve L x = b (forward substitution) */
function forwardSubstitute(L: number[][], b: number[]): number[] {
  const n = b.length;
  const x = Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    x[i] = b[i];
    for (let j = 0; j < i; j++) {
      x[i] -= L[i][j] * x[j];
    }
    x[i] /= L[i][i];
  }
  return x;
}

/** Solve L^T x = b (backward substitution) */
function backSubstitute(L: number[][], b: number[]): number[] {
  const n = b.length;
  const x = Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    x[i] = b[i];
    for (let j = i + 1; j < n; j++) {
      x[i] -= L[j][i] * x[j];
    }
    x[i] /= L[i][i];
  }
  return x;
}

/** Solve (L L^T) x = b */
function choleskyBacksolve(L: number[][], b: number[]): number[] {
  const y = forwardSubstitute(L, b);
  return backSubstitute(L, y);
}
