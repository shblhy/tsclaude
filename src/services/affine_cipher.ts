export class AffineCipher {
  private a: number;
  private b: number;
  private aInv: number;

  constructor(a: number, b: number) {
    if (this.gcd(a, 26) !== 1) {
      throw new Error(`'a' must be coprime with 26, got ${a}`);
    }
    this.a = a;
    this.b = b;
    this.aInv = this.modInverse(a, 26);
  }

  private gcd(x: number, y: number): number {
    return y === 0 ? x : this.gcd(y, x % y);
  }

  private modInverse(a: number, m: number): number {
    for (let x = 1; x < m; x++) {
      if ((a * x) % m === 1) return x;
    }
    throw new Error("No modular inverse");
  }

  encrypt(text: string): string {
    return text.toUpperCase().replace(/[^A-Z]/g, "").split("").map(ch => {
      const x = ch.charCodeAt(0) - 65;
      return String.fromCharCode(((this.a * x + this.b) % 26) + 65);
    }).join("");
  }

  decrypt(text: string): string {
    return text.toUpperCase().replace(/[^A-Z]/g, "").split("").map(ch => {
      const y = ch.charCodeAt(0) - 65;
      return String.fromCharCode(((this.aInv * (y - this.b + 26)) % 26) + 65);
    }).join("");
  }
}
