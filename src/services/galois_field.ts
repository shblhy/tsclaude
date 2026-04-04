// GF(2^n) - Binary Galois Field
export class GaloisField {
  private n: number;
  private poly: number;
  private size: number;

  constructor(n: number, irreduciblePoly: number) {
    this.n = n;
    this.poly = irreduciblePoly;
    this.size = 1 << n;
  }

  add(a: number, b: number): number {
    return a ^ b;
  }

  multiply(a: number, b: number): number {
    let result = 0;
    let aa = a;
    let bb = b;
    while (bb > 0) {
      if (bb & 1) result ^= aa;
      aa <<= 1;
      if (aa & this.size) aa ^= this.poly;
      bb >>= 1;
    }
    return result;
  }

  power(base: number, exp: number): number {
    let result = 1;
    let b = base;
    let e = exp;
    while (e > 0) {
      if (e & 1) result = this.multiply(result, b);
      b = this.multiply(b, b);
      e >>= 1;
    }
    return result;
  }

  inverse(a: number): number {
    if (a === 0) throw new Error("Zero has no inverse in GF");
    // a^(2^n - 2) = a^(-1)
    return this.power(a, this.size - 2);
  }
}
