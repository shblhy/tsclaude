// Chebyshev Polynomial Approximation
// Approximates any smooth function on [a,b] using Chebyshev nodes and coefficients
// Achieves near-minimax error (equioscillation property)

export class ChebyshevApproximation {
  private a: number;
  private b: number;
  private n: number;
  private c: number[];

  constructor(f: (x: number) => number, a: number, b: number, n: number) {
    this.a = a;
    this.b = b;
    this.n = n;
    this.c = this.computeCoefficients(f);
  }

  private computeCoefficients(f: (x: number) => number): number[] {
    const n = this.n;
    const { a, b } = this;

    // Sample at Chebyshev nodes: x_k = cos((2k+1)*pi/(2n)) mapped to [a,b]
    const fvals: number[] = [];
    for (let k = 0; k < n; k++) {
      const t = Math.cos((Math.PI * (2 * k + 1)) / (2 * n));
      const x = 0.5 * (b - a) * t + 0.5 * (b + a);
      fvals.push(f(x));
    }

    // Compute Chebyshev coefficients via DCT-III
    const c: number[] = new Array(n).fill(0);
    for (let j = 0; j < n; j++) {
      let sum = 0;
      for (let k = 0; k < n; k++) {
        sum += fvals[k] * Math.cos((Math.PI * j * (2 * k + 1)) / (2 * n));
      }
      c[j] = (2 / n) * sum;
    }
    c[0] /= 2;
    return c;
  }

  /** Evaluate the approximation at x using Clenshaw's algorithm */
  evaluate(x: number): number {
    const { a, b, n, c } = this;
    // Map x from [a,b] to [-1,1]
    const t = (2 * x - (a + b)) / (b - a);

    // Clenshaw recurrence for T_n(t)
    let b2 = 0, b1 = 0;
    for (let j = n - 1; j >= 1; j--) {
      const tmp = 2 * t * b1 - b2 + c[j];
      b2 = b1;
      b1 = tmp;
    }
    return t * b1 - b2 + c[0];
  }

  /** Return the Chebyshev coefficients */
  coefficients(): number[] {
    return [...this.c];
  }
}
