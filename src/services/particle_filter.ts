/**
 * Sequential Monte Carlo (Particle Filter) for nonlinear/non-Gaussian state estimation.
 * Uses systematic resampling when ESS drops below threshold.
 */

export interface ParticleFilterParams {
  numParticles: number;
  processNoise: number;      // std dev of state transition noise
  measurementNoise: number;  // std dev of measurement noise
  initialState: number;
  initialSpread: number;     // std dev for initial particle spread
  resampleThreshold?: number; // ESS threshold for resampling (default 0.5)
}

export class ParticleFilter {
  private particles: number[];
  private weights: number[];
  private readonly N: number;
  private readonly params: Required<ParticleFilterParams>;

  constructor(params: ParticleFilterParams) {
    this.params = {
      resampleThreshold: 0.5,
      ...params,
    };
    this.N = params.numParticles;
    
    // Initialize particles from Gaussian around initial state
    this.particles = Array.from({ length: this.N }, () =>
      params.initialState + randn() * params.initialSpread
    );
    this.weights = Array(this.N).fill(1 / this.N);
  }

  /** Update particle filter with new measurement. */
  update(measurement: number): void {
    // Predict: propagate particles through state transition
    this.particles = this.particles.map((p) =>
      p + randn() * this.params.processNoise
    );

    // Update: weight by likelihood p(z | x)
    const R = this.params.measurementNoise;
    this.weights = this.weights.map((w, i) => {
      const diff = measurement - this.particles[i];
      const likelihood = Math.exp(-0.5 * diff * diff / (R * R));
      return w * likelihood;
    });

    // Normalize weights
    const sumW = this.weights.reduce((a, b) => a + b, 0);
    if (sumW > 0) {
      this.weights = this.weights.map((w) => w / sumW);
    } else {
      this.weights = Array(this.N).fill(1 / this.N);
    }

    // Resample if ESS drops below threshold
    if (this.getESS() < this.N * this.params.resampleThreshold) {
      this.resample();
    }
  }

  /** Weighted mean estimate. */
  getEstimate(): number {
    return this.particles.reduce((sum, p, i) => sum + p * this.weights[i], 0);
  }

  /** Weighted variance. */
  getVariance(): number {
    const mean = this.getEstimate();
    return this.particles.reduce((sum, p, i) => sum + this.weights[i] * (p - mean) ** 2, 0);
  }

  /** Effective Sample Size: 1 / sum(w^2). */
  getESS(): number {
    const sumSq = this.weights.reduce((sum, w) => sum + w * w, 0);
    return sumSq > 0 ? 1 / sumSq : 0;
  }

  getParticles(): number[] { return [...this.particles]; }
  getWeights(): number[] { return [...this.weights]; }

  /** Systematic resampling: O(N) efficient resampling. */
  private resample(): void {
    const cumWeights = [];
    let cumSum = 0;
    for (const w of this.weights) {
      cumSum += w;
      cumWeights.push(cumSum);
    }

    const newParticles: number[] = [];
    const step = 1 / this.N;
    let u = Math.random() * step;
    let j = 0;

    for (let i = 0; i < this.N; i++) {
      while (j < this.N - 1 && cumWeights[j] < u) j++;
      newParticles.push(this.particles[j]);
      u += step;
    }

    this.particles = newParticles;
    this.weights = Array(this.N).fill(1 / this.N);
  }
}

function randn(): number {
  const u = 1 - Math.random();
  const v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
