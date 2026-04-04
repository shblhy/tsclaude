/**
 * Naive Bayes classifiers.
 * - GaussianNaiveBayes: continuous features, Gaussian likelihood.
 * - MultinomialNaiveBayes: count features, multinomial likelihood with Laplace smoothing.
 */

export class GaussianNaiveBayes {
  private classes: number[] = [];
  private logPrior: Map<number, number> = new Map();
  private mean: Map<number, number[]> = new Map();
  private variance: Map<number, number[]> = new Map();

  fit(X: number[][], y: number[]): void {
    this.classes = [...new Set(y)].sort((a, b) => a - b);
    const n = y.length;
    for (const c of this.classes) {
      const rows = X.filter((_, i) => y[i] === c);
      const count = rows.length;
      this.logPrior.set(c, Math.log(count / n));
      const nf = X[0].length;
      const mu = Array.from({ length: nf }, (_, j) => rows.reduce((s, r) => s + r[j], 0) / count);
      const va = Array.from({ length: nf }, (_, j) =>
        rows.reduce((s, r) => s + (r[j] - mu[j]) ** 2, 0) / count + 1e-9
      );
      this.mean.set(c, mu);
      this.variance.set(c, va);
    }
  }

  private logLikelihood(x: number[], c: number): number {
    const mu = this.mean.get(c)!;
    const va = this.variance.get(c)!;
    return x.reduce((s, xi, j) => s - 0.5 * Math.log(2 * Math.PI * va[j]) - (xi - mu[j]) ** 2 / (2 * va[j]), 0);
  }

  predict(x: number[]): number {
    return this.classes.reduce((best, c) =>
      this.logPrior.get(c)! + this.logLikelihood(x, c) >
      this.logPrior.get(best)! + this.logLikelihood(x, best) ? c : best
    );
  }

  predictProba(x: number[]): Record<number, number> {
    const logScores = this.classes.map(c => ({ c, s: this.logPrior.get(c)! + this.logLikelihood(x, c) }));
    const maxS = Math.max(...logScores.map(e => e.s));
    const exps = logScores.map(e => ({ c: e.c, e: Math.exp(e.s - maxS) }));
    const sum = exps.reduce((a, e) => a + e.e, 0);
    const result: Record<number, number> = {};
    for (const { c, e } of exps) result[c] = e / sum;
    return result;
  }
}

export class MultinomialNaiveBayes {
  private classes: string[] = [];
  private logPrior: Map<string, number> = new Map();
  private logProb: Map<string, number[]> = new Map();

  constructor(private readonly alpha: number = 1.0) {}

  fit(X: number[][], y: string[]): void {
    this.classes = [...new Set(y)].sort();
    const n = y.length;
    for (const c of this.classes) {
      const rows = X.filter((_, i) => y[i] === c);
      this.logPrior.set(c, Math.log(rows.length / n));
      const nf = X[0].length;
      const counts = Array.from({ length: nf }, (_, j) =>
        rows.reduce((s, r) => s + r[j], 0) + this.alpha
      );
      const total = counts.reduce((a, b) => a + b, 0);
      this.logProb.set(c, counts.map(cnt => Math.log(cnt / total)));
    }
  }

  predict(x: number[]): string {
    return this.classes.reduce((best, c) => {
      const lp = this.logPrior.get(c)! + x.reduce((s, xi, j) => s + xi * this.logProb.get(c)![j], 0);
      const bestLp = this.logPrior.get(best)! + x.reduce((s, xi, j) => s + xi * this.logProb.get(best)![j], 0);
      return lp > bestLp ? c : best;
    });
  }
}
