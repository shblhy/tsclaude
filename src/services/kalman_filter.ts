/**
 * Kalman Filter implementations:
 * - KalmanFilter1D: scalar state filter
 * - KalmanFilterND: multi-dimensional linear Kalman filter
 */

export interface KalmanParams1D {
  processNoise: number;   // Q: process noise variance
  measurementNoise: number; // R: measurement noise variance
  initialEstimate?: number;
  initialVariance?: number;
}

export interface KalmanResult1D {
  estimate: number;
  variance: number;
  kalmanGain: number;
}

export class KalmanFilter1D {
  private x: number;   // state estimate
  private P: number;   // error variance
  private Q: number;   // process noise
  private R: number;   // measurement noise

  constructor(params: KalmanParams1D) {
    this.Q = params.processNoise;
    this.R = params.measurementNoise;
    this.x = params.initialEstimate ?? 0;
    this.P = params.initialVariance ?? 1;
  }

  update(measurement: number): KalmanResult1D {
    // Predict step (identity state transition)
    const xPred = this.x;
    const PPred = this.P + this.Q;

    // Update step
    const K = PPred / (PPred + this.R);
    this.x = xPred + K * (measurement - xPred);
    this.P = (1 - K) * PPred;

    return { estimate: this.x, variance: this.P, kalmanGain: K };
  }

  getEstimate(): number { return this.x; }
  getVariance(): number { return this.P; }
}

type Matrix = number[][];

export class KalmanFilterND {
  private x: number[];  // state vector
  private P: Matrix;    // error covariance

  constructor(
    private F: Matrix,  // state transition
    private H: Matrix,  // observation model
    private Q: Matrix,  // process noise covariance
    private R: Matrix,  // measurement noise covariance
    initialState?: number[],
    initialCovariance?: Matrix,
  ) {
    const n = F.length;
    this.x = initialState ?? Array(n).fill(0);
    this.P = initialCovariance ?? identity(n);
  }

  predict(): void {
    // x = F * x
    this.x = matVec(this.F, this.x);
    // P = F * P * F^T + Q
    this.P = matAdd(matMul(matMul(this.F, this.P), transpose(this.F)), this.Q);
  }

  update(z: number[]): void {
    this.predict();

    // Innovation: y = z - H * x
    const y = vecSub(z, matVec(this.H, this.x));

    // Innovation covariance: S = H * P * H^T + R
    const S = matAdd(matMul(matMul(this.H, this.P), transpose(this.H)), this.R);

    // Kalman gain: K = P * H^T * S^{-1}
    const K = matMul(matMul(this.P, transpose(this.H)), matInv(S));

    // Update state: x = x + K * y
    this.x = vecAdd(this.x, matVec(K, y));

    // Update covariance: P = (I - K*H) * P
    const n = this.F.length;
    const IKH = matSub(identity(n), matMul(K, this.H));
    this.P = matMul(IKH, this.P);
  }

  getState(): number[] { return [...this.x]; }
  getCovariance(): Matrix { return this.P.map((r) => [...r]); }
}

// Matrix utilities
function identity(n: number): Matrix {
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 1 : 0));
}

function transpose(A: Matrix): Matrix {
  return A[0].map((_, j) => A.map((row) => row[j]));
}

function matMul(A: Matrix, B: Matrix): Matrix {
  const m = A.length, k = B.length, n = B[0].length;
  return Array.from({ length: m }, (_, i) =>
    Array.from({ length: n }, (_, j) =>
      Array.from({ length: k }, (_, l) => A[i][l] * B[l][j]).reduce((a, b) => a + b, 0)
    )
  );
}

function matAdd(A: Matrix, B: Matrix): Matrix {
  return A.map((row, i) => row.map((v, j) => v + B[i][j]));
}

function matSub(A: Matrix, B: Matrix): Matrix {
  return A.map((row, i) => row.map((v, j) => v - B[i][j]));
}

function matVec(A: Matrix, x: number[]): number[] {
  return A.map((row) => row.reduce((sum, v, j) => sum + v * x[j], 0));
}

function vecAdd(a: number[], b: number[]): number[] {
  return a.map((v, i) => v + b[i]);
}

function vecSub(a: number[], b: number[]): number[] {
  return a.map((v, i) => v - b[i]);
}

/** Matrix inverse for small matrices via Gaussian elimination. */
function matInv(A: Matrix): Matrix {
  const n = A.length;
  const aug = A.map((row, i) => [...row, ...Array.from({ length: n }, (_, j) => i === j ? 1 : 0)]);
  
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(aug[row][col]) > Math.abs(aug[pivot][col])) pivot = row;
    }
    [aug[col], aug[pivot]] = [aug[pivot], aug[col]];
    const scale = aug[col][col];
    for (let j = 0; j < 2 * n; j++) aug[col][j] /= scale;
    for (let row = 0; row < n; row++) {
      if (row !== col) {
        const f = aug[row][col];
        for (let j = 0; j < 2 * n; j++) aug[row][j] -= f * aug[col][j];
      }
    }
  }
  return aug.map((row) => row.slice(n));
}
