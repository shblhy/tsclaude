export interface MHOptions {
  stepSize: number;
  burnIn: number;
}

/**
 * Metropolis-Hastings MCMC sampler for arbitrary probability distributions.
 * Uses a symmetric proposal distribution. Accepts/rejects based on target log-prob ratio.
 */
export class MetropolisHastings {
  private _accepted = 0;
  private _total = 0;

  constructor(private readonly opts: MHOptions) {}

  sample<T>(
    initial: T,
    logTarget: (x: T) => number,
    propose: (x: T) => T,
    nSamples: number
  ): T[] {
    let current = initial;
    let currentLogP = logTarget(current);
    this._accepted = 0;
    this._total = 0;

    // Burn-in phase
    for (let i = 0; i < this.opts.burnIn; i++) {
      const proposed = propose(current);
      const proposedLogP = logTarget(proposed);
      const logRatio = proposedLogP - currentLogP;
      if (logRatio >= 0 || Math.random() < Math.exp(logRatio)) {
        current = proposed;
        currentLogP = proposedLogP;
      }
    }

    const samples: T[] = [];
    for (let i = 0; i < nSamples; i++) {
      const proposed = propose(current);
      const proposedLogP = logTarget(proposed);
      const logRatio = proposedLogP - currentLogP;
      this._total++;
      if (logRatio >= 0 || Math.random() < Math.exp(logRatio)) {
        current = proposed;
        currentLogP = proposedLogP;
        this._accepted++;
      }
      samples.push(current);
    }

    return samples;
  }

  get acceptanceRate(): number {
    return this._total === 0 ? 0 : this._accepted / this._total;
  }
}
