// Linear Basis over GF(2) (XOR basis)
// Efficiently represents the span of a set of integers under XOR
// Supports: insert, max XOR, can represent, merge

export class LinearBasis {
  private basis: number[];
  private static readonly BITS = 30;

  constructor() {
    this.basis = new Array(LinearBasis.BITS + 1).fill(0);
  }

  insert(v: number): boolean {
    for (let i = LinearBasis.BITS; i >= 0; i--) {
      if (!(v >> i & 1)) continue;
      if (!this.basis[i]) {
        this.basis[i] = v;
        return true;
      }
      v ^= this.basis[i];
    }
    return false; // v is already representable
  }

  // Number of linearly independent vectors
  size(): number {
    return this.basis.filter(v => v !== 0).length;
  }

  // Maximum XOR value achievable from any subset
  maxXor(): number {
    let res = 0;
    for (let i = LinearBasis.BITS; i >= 0; i--) {
      res = Math.max(res, res ^ this.basis[i]);
    }
    return res;
  }

  // Maximum XOR of any subset XOR with given value
  maxXorWith(val: number): number {
    let res = val;
    for (let i = LinearBasis.BITS; i >= 0; i--) {
      res = Math.max(res, res ^ this.basis[i]);
    }
    return res;
  }

  // Check if value can be represented as XOR of some subset
  canRepresent(v: number): boolean {
    for (let i = LinearBasis.BITS; i >= 0; i--) {
      if (!(v >> i & 1)) continue;
      if (!this.basis[i]) return false;
      v ^= this.basis[i];
    }
    return true; // v == 0 after reduction
  }

  // Merge another basis into this one
  merge(other: LinearBasis): void {
    for (let i = LinearBasis.BITS; i >= 0; i--) {
      if (other.basis[i]) this.insert(other.basis[i]);
    }
  }

  // K-th smallest XOR value (0-indexed, 0 = empty subset = 0)
  kthSmallest(k: number): number {
    const reduced: number[] = [];
    for (let i = 0; i <= LinearBasis.BITS; i++) {
      if (this.basis[i]) reduced.push(this.basis[i]);
    }
    // Reduce to canonical form
    for (let i = reduced.length - 1; i >= 0; i--) {
      for (let j = i - 1; j >= 0; j--) {
        reduced[i] = Math.min(reduced[i], reduced[i] ^ reduced[j]);
      }
    }
    // k-th element
    let res = 0;
    for (let i = 0; i < reduced.length; i++) {
      if (k & 1) res ^= reduced[i];
      k >>= 1;
    }
    return res;
  }
}
