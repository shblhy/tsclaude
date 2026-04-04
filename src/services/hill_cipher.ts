export class HillCipher {
  private key: number[][];
  private keyInv: number[][];
  private n: number;

  constructor(key: number[][]) {
    this.n = key.length;
    this.key = key;
    const det = this.determinant(key);
    const detMod = ((det % 26) + 26) % 26;
    const detInv = this.modInverse(detMod, 26);
    if (detInv === -1) throw new Error("Key matrix is not invertible mod 26");
    this.keyInv = this.adjugate(key).map(row =>
      row.map(v => ((v * detInv) % 26 + 26) % 26)
    );
  }

  private gcd(a: number, b: number): number {
    return b === 0 ? a : this.gcd(b, a % b);
  }

  private modInverse(a: number, m: number): number {
    for (let x = 1; x < m; x++) if ((a * x) % m === 1) return x;
    return -1;
  }

  private determinant(m: number[][]): number {
    const n = m.length;
    if (n === 1) return m[0][0];
    if (n === 2) return m[0][0] * m[1][1] - m[0][1] * m[1][0];
    let det = 0;
    for (let c = 0; c < n; c++) {
      det += Math.pow(-1, c) * m[0][c] * this.determinant(this.minor(m, 0, c));
    }
    return det;
  }

  private minor(m: number[][], row: number, col: number): number[][] {
    return m.filter((_, i) => i !== row).map(r => r.filter((_, j) => j !== col));
  }

  private adjugate(m: number[][]): number[][] {
    const n = m.length;
    const adj: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        adj[j][i] = Math.pow(-1, i + j) * this.determinant(this.minor(m, i, j));
      }
    }
    return adj;
  }

  private multiplyVec(mat: number[][], vec: number[]): number[] {
    return mat.map(row => ((row.reduce((s, v, i) => s + v * vec[i], 0)) % 26 + 26) % 26);
  }

  private process(text: string, mat: number[][]): string {
    const t = text.toUpperCase().replace(/[^A-Z]/g, "");
    let padded = t;
    while (padded.length % this.n !== 0) padded += "X";
    let result = "";
    for (let i = 0; i < padded.length; i += this.n) {
      const block = padded.slice(i, i + this.n).split("").map(c => c.charCodeAt(0) - 65);
      const enc = this.multiplyVec(mat, block);
      result += enc.map(v => String.fromCharCode(v + 65)).join("");
    }
    return result;
  }

  encrypt(text: string): string {
    return this.process(text, this.key);
  }

  decrypt(text: string): string {
    return this.process(text, this.keyInv);
  }
}
