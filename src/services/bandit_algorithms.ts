/**
 * Multi-Armed Bandit algorithms:
 * - UCB1: Upper Confidence Bound
 * - Thompson Sampling: Bayesian Beta-Bernoulli
 * - Epsilon-Greedy: simple exploration strategy
 */

export class UCB1Bandit {
  private counts: number[];
  private values: number[];
  private t: number = 0;

  constructor(private k: number) {
    this.counts = Array(k).fill(0);
    this.values = Array(k).fill(0);
  }

  select(): number {
    // Pull each arm once first
    for (let i = 0; i < this.k; i++) {
      if (this.counts[i] === 0) return i;
    }
    // UCB1 formula: value + sqrt(2 * ln(t) / n_i)
    let best = 0;
    let bestScore = -Infinity;
    for (let i = 0; i < this.k; i++) {
      const ucb = this.values[i] + Math.sqrt((2 * Math.log(this.t)) / this.counts[i]);
      if (ucb > bestScore) { bestScore = ucb; best = i; }
    }
    return best;
  }

  update(arm: number, reward: number): void {
    this.t++;
    this.counts[arm]++;
    // Incremental mean update
    this.values[arm] += (reward - this.values[arm]) / this.counts[arm];
  }

  getCounts(): number[] { return [...this.counts]; }
  getValues(): number[] { return [...this.values]; }
}

export interface BetaStats {
  alpha: number;
  beta: number;
}

export class ThompsonSamplingBandit {
  private alpha: number[];  // successes + 1
  private beta: number[];   // failures + 1

  constructor(private k: number) {
    this.alpha = Array(k).fill(1);
    this.beta = Array(k).fill(1);
  }

  select(): number {
    // Sample from Beta(alpha, beta) for each arm, pick max
    let best = 0;
    let bestSample = -Infinity;
    for (let i = 0; i < this.k; i++) {
      const sample = sampleBeta(this.alpha[i], this.beta[i]);
      if (sample > bestSample) { bestSample = sample; best = i; }
    }
    return best;
  }

  update(arm: number, reward: number): void {
    if (reward > 0.5) {
      this.alpha[arm]++;
    } else {
      this.beta[arm]++;
    }
  }

  getStats(): BetaStats[] {
    return this.alpha.map((a, i) => ({ alpha: a, beta: this.beta[i] }));
  }
}

/** Beta distribution sampler using Johnk's method */
function sampleBeta(alpha: number, beta: number): number {
  // Use gamma sampling approximation
  const ga = sampleGamma(alpha);
  const gb = sampleGamma(beta);
  return ga / (ga + gb);
}

function sampleGamma(shape: number): number {
  // Marsaglia-Tsang method
  if (shape < 1) {
    return sampleGamma(1 + shape) * Math.pow(Math.random(), 1 / shape);
  }
  const d = shape - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  while (true) {
    let x: number, v: number;
    do {
      x = randn();
      v = 1 + c * x;
    } while (v <= 0);
    v = v * v * v;
    const u = Math.random();
    if (u < 1 - 0.0331 * (x * x) * (x * x)) return d * v;
    if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
  }
}

function randn(): number {
  // Box-Muller
  const u = 1 - Math.random();
  const v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export class EpsilonGreedyBandit {
  private counts: number[];
  private values: number[];

  constructor(private k: number, private epsilon: number = 0.1) {
    this.counts = Array(k).fill(0);
    this.values = Array(k).fill(0);
  }

  select(): number {
    if (Math.random() < this.epsilon) {
      return Math.floor(Math.random() * this.k);
    }
    let best = 0;
    for (let i = 1; i < this.k; i++) {
      if (this.values[i] > this.values[best]) best = i;
    }
    return best;
  }

  update(arm: number, reward: number): void {
    this.counts[arm]++;
    this.values[arm] += (reward - this.values[arm]) / this.counts[arm];
  }

  getCounts(): number[] { return [...this.counts]; }
}
