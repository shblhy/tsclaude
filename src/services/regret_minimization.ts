/**
 * Regret Minimization for online learning and game solving.
 * - RegretMinimizer: Regret Matching for internal regret (CFR-style)
 * - ExternalRegretMinimizer: Multiplicative Weights for external regret
 */

export class RegretMinimizer {
  private cumulativeRegret: number[];
  private cumulativeStrategy: number[];
  private t: number = 0;

  constructor(private k: number) {
    this.cumulativeRegret = Array(k).fill(0);
    this.cumulativeStrategy = Array(k).fill(0);
  }

  /** Get current mixed strategy via regret matching. */
  getStrategy(): number[] {
    const posRegrets = this.cumulativeRegret.map((r) => Math.max(r, 0));
    const sum = posRegrets.reduce((a, b) => a + b, 0);
    if (sum > 0) {
      return posRegrets.map((r) => r / sum);
    }
    return Array(this.k).fill(1 / this.k);
  }

  /**
   * Update regrets given utility vector for each action.
   * Utility should be the payoff if that action were taken.
   */
  update(utilities: number[]): void {
    const strategy = this.getStrategy();
    const expectedUtility = strategy.reduce((sum, p, i) => sum + p * utilities[i], 0);
    
    // Accumulate counterfactual regrets
    for (let i = 0; i < this.k; i++) {
      this.cumulativeRegret[i] += utilities[i] - expectedUtility;
      this.cumulativeStrategy[i] += strategy[i];
    }
    this.t++;
  }

  /** Average strategy converges to Nash equilibrium strategy. */
  getAverageStrategy(): number[] {
    const sum = this.cumulativeStrategy.reduce((a, b) => a + b, 0);
    if (sum <= 0) return Array(this.k).fill(1 / this.k);
    return this.cumulativeStrategy.map((s) => s / sum);
  }

  getTotalRegret(): number {
    return Math.max(...this.cumulativeRegret);
  }
}

/** Multiplicative Weights Update for external regret minimization. */
export class ExternalRegretMinimizer {
  private weights: number[];
  private cumulativeLoss: number[];
  private bestFixedLoss: number;
  private totalLoss: number;
  private t: number = 0;
  private readonly eta: number;

  constructor(private k: number, eta?: number) {
    this.weights = Array(k).fill(1);
    this.cumulativeLoss = Array(k).fill(0);
    this.bestFixedLoss = 0;
    this.totalLoss = 0;
    // Optimal learning rate for [0,1] losses over T rounds
    this.eta = eta ?? 0.1;
  }

  getStrategy(): number[] {
    const sum = this.weights.reduce((a, b) => a + b, 0);
    return this.weights.map((w) => w / sum);
  }

  observeLoss(losses: number[]): void {
    const strategy = this.getStrategy();
    
    // Accumulate losses for regret computation
    let expectedLoss = 0;
    for (let i = 0; i < this.k; i++) {
      this.cumulativeLoss[i] += losses[i];
      expectedLoss += strategy[i] * losses[i];
    }
    this.totalLoss += expectedLoss;
    
    // Multiplicative weights update
    for (let i = 0; i < this.k; i++) {
      this.weights[i] *= Math.exp(-this.eta * losses[i]);
    }
    this.t++;
    
    // Best fixed action so far
    const minCumLoss = Math.min(...this.cumulativeLoss);
    this.bestFixedLoss = minCumLoss;
  }

  /** External regret: total loss - best fixed action loss. */
  getAverageRegret(): number {
    if (this.t === 0) return 0;
    return (this.totalLoss - this.bestFixedLoss) / this.t;
  }
}
