export interface GcdResult {
  gcd: number;
  x: number;
  y: number;
}

export class ExtendedEuclidean {
  compute(a: number, b: number): GcdResult {
    a = Math.abs(a);
    b = Math.abs(b);
    if (b === 0) return { gcd: a, x: 1, y: 0 };
    const { gcd, x: x1, y: y1 } = this.compute(b, a % b);
    return { gcd, x: y1, y: x1 - Math.floor(a / b) * y1 };
  }

  modInverse(a: number, m: number): number {
    const { gcd, x } = this.compute(((a % m) + m) % m, m);
    if (gcd !== 1) throw new Error(`No inverse: ${a} and ${m} are not coprime`);
    return ((x % m) + m) % m;
  }
}
