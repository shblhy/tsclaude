// Reed-Solomon simplified: systematic encoding over GF(2^8) with Berlekamp-Welch style error detection
// Simplified version using polynomial evaluation over GF(256)

const GF_EXP: number[] = new Array(512);
const GF_LOG: number[] = new Array(256);

function initGF(): void {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x = x << 1;
    if (x & 0x100) x ^= 0x11d; // primitive polynomial x^8 + x^4 + x^3 + x^2 + 1
    x &= 0xff;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  GF_LOG[0] = 0;
}

initGF();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function gfDiv(a: number, b: number): number {
  if (b === 0) throw new Error('Division by zero');
  if (a === 0) return 0;
  return GF_EXP[(GF_LOG[a] + 255 - GF_LOG[b]) % 255];
}

function gfPow(a: number, n: number): number {
  return GF_EXP[(GF_LOG[a] * n) % 255];
}

/** Polynomial multiplication in GF(256) */
function polyMul(p: number[], q: number[]): number[] {
  const result = new Array(p.length + q.length - 1).fill(0);
  for (let i = 0; i < p.length; i++) {
    for (let j = 0; j < q.length; j++) {
      result[i + j] ^= gfMul(p[i], q[j]);
    }
  }
  return result;
}

/** Evaluate polynomial at x in GF(256) */
function polyEval(p: number[], x: number): number {
  let result = 0;
  for (let i = p.length - 1; i >= 0; i--) {
    result = gfMul(result, x) ^ p[i];
  }
  return result;
}

export class ReedSolomonSimple {
  private readonly nsym: number; // number of error correction symbols

  constructor(nsym = 4) {
    this.nsym = nsym;
  }

  /** Generate generator polynomial */
  private generatorPoly(): number[] {
    let g = [1];
    for (let i = 0; i < this.nsym; i++) {
      g = polyMul(g, [1, gfPow(2, i)]);
    }
    return g;
  }

  /** Encode: append error correction symbols to message */
  encode(message: number[]): number[] {
    const gen = this.generatorPoly();
    const msgPoly = [...message, ...new Array(this.nsym).fill(0)];
    // Polynomial division: remainder is ECC
    const remainder = [...msgPoly];
    for (let i = 0; i < message.length; i++) {
      const coef = remainder[i];
      if (coef !== 0) {
        for (let j = 1; j < gen.length; j++) {
          remainder[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return [...message, ...remainder.slice(message.length)];
  }

  /** Compute syndromes - codeword as polynomial with index 0 = highest degree */
  private syndromes(codeword: number[]): number[] {
    // Treat codeword as polynomial evaluated at roots 2^0, 2^1, ..., 2^(nsym-1)
    return Array.from({ length: this.nsym }, (_, i) => {
      let result = 0;
      const alpha = gfPow(2, i);
      for (const coef of codeword) {
        result = gfMul(result, alpha) ^ coef;
      }
      return result;
    });
  }

  /** Check if codeword has errors (all syndromes should be 0) */
  check(codeword: number[]): boolean {
    return this.syndromes(codeword).every(s => s === 0);
  }
}

export { gfMul, gfDiv, gfPow, polyMul, polyEval };
