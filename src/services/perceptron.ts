/**
 * Perceptron and Averaged Perceptron for binary classification.
 * Uses +1/-1 labels. The averaged variant tracks cumulative weight sums
 * for better generalisation (Collins 2002).
 */
export class Perceptron {
  protected w: number[];
  protected b: number = 0;

  constructor(protected readonly nFeatures: number, protected readonly lr: number = 1.0) {
    this.w = new Array(nFeatures).fill(0);
  }

  protected dotBias(x: number[]): number {
    return x.reduce((s, xi, i) => s + xi * this.w[i], 0) + this.b;
  }

  score(x: number[]): number {
    return this.dotBias(x);
  }

  predict(x: number[]): number {
    return this.dotBias(x) >= 0 ? 1 : -1;
  }

  fit(X: number[][], y: number[], epochs: number = 10): void {
    for (let e = 0; e < epochs; e++) {
      for (let i = 0; i < X.length; i++) {
        const pred = this.predict(X[i]);
        if (pred !== y[i]) {
          const delta = this.lr * y[i];
          for (let j = 0; j < this.nFeatures; j++) this.w[j] += delta * X[i][j];
          this.b += delta;
        }
      }
    }
  }
}

export class AveragedPerceptron extends Perceptron {
  private wSum: number[];
  private bSum: number = 0;
  private t: number = 0;

  constructor(nFeatures: number, lr: number = 1.0) {
    super(nFeatures, lr);
    this.wSum = new Array(nFeatures).fill(0);
  }

  fit(X: number[][], y: number[], epochs: number = 10): void {
    for (let e = 0; e < epochs; e++) {
      for (let i = 0; i < X.length; i++) {
        const pred = this.predict(X[i]);
        if (pred !== y[i]) {
          const delta = this.lr * y[i];
          for (let j = 0; j < this.nFeatures; j++) this.w[j] += delta * X[i][j];
          this.b += delta;
        }
        this.t++;
        for (let j = 0; j < this.nFeatures; j++) this.wSum[j] += this.w[j];
        this.bSum += this.b;
      }
    }
    // replace weights with averages
    if (this.t > 0) {
      for (let j = 0; j < this.nFeatures; j++) this.w[j] = this.wSum[j] / this.t;
      this.b = this.bSum / this.t;
    }
  }
}
