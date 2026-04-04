// Wavelet Matrix: supports kth smallest and count queries in O(log V) time
// V = value range, n = array size

class BitVector {
  private bits: Uint32Array;
  private prefix: Int32Array;
  private n: number;

  constructor(n: number) {
    this.n = n;
    this.bits = new Uint32Array(Math.ceil(n / 32));
    this.prefix = new Int32Array(Math.ceil(n / 32) + 1);
  }

  set(i: number): void {
    this.bits[i >> 5] |= (1 << (i & 31));
  }

  build(): void {
    this.prefix[0] = 0;
    for (let i = 0; i < this.bits.length; i++) {
      this.prefix[i + 1] = this.prefix[i] + popcount(this.bits[i]);
    }
  }

  rank1(i: number): number {
    // Count 1s in [0, i)
    const block = i >> 5;
    const offset = i & 31;
    return this.prefix[block] + popcount(this.bits[block] & ((1 << offset) - 1));
  }

  rank0(i: number): number {
    return i - this.rank1(i);
  }

  access(i: number): number {
    return (this.bits[i >> 5] >> (i & 31)) & 1;
  }
}

function popcount(x: number): number {
  x = x - ((x >> 1) & 0x55555555);
  x = (x & 0x33333333) + ((x >> 2) & 0x33333333);
  return ((x + (x >> 4)) & 0x0f0f0f0f) * 0x01010101 >>> 24;
}

export class WaveletMatrix {
  private levels: BitVector[];
  private zeros: number[]; // number of 0s at each level
  private n: number;
  private LOG: number;

  constructor(arr: number[]) {
    this.n = arr.length;
    const maxVal = arr.reduce((a, b) => Math.max(a, b), 0);
    this.LOG = Math.max(1, Math.ceil(Math.log2(maxVal + 2)));
    this.levels = [];
    this.zeros = new Array(this.LOG).fill(0);

    let cur = arr.slice();
    for (let d = this.LOG - 1; d >= 0; d--) {
      const bv = new BitVector(this.n);
      const zeros: number[] = [];
      const ones: number[] = [];
      for (let i = 0; i < this.n; i++) {
        const bit = (cur[i] >> d) & 1;
        if (bit === 0) {
          zeros.push(cur[i]);
        } else {
          bv.set(i);
          ones.push(cur[i]);
        }
      }
      bv.build();
      this.zeros[d] = zeros.length;
      this.levels[d] = bv;
      cur = [...zeros, ...ones];
    }
  }

  // Count of values < v in [l, r]
  countLess(l: number, r: number, v: number): number {
    r++; // convert to exclusive
    let lo = l, hi = r;
    let count = 0;
    for (let d = this.LOG - 1; d >= 0; d--) {
      const bv = this.levels[d];
      const bit = (v >> d) & 1;
      const lo0 = bv.rank0(lo);
      const hi0 = bv.rank0(hi);
      if (bit === 1) {
        count += hi0 - lo0;
        lo = this.zeros[d] + bv.rank1(lo);
        hi = this.zeros[d] + bv.rank1(hi);
      } else {
        lo = lo0;
        hi = hi0;
      }
    }
    return count;
  }

  // kth smallest in [l, r] (1-indexed)
  kthSmallest(l: number, r: number, k: number): number {
    r++;
    let lo = l, hi = r;
    let val = 0;
    for (let d = this.LOG - 1; d >= 0; d--) {
      const bv = this.levels[d];
      const cnt0 = bv.rank0(hi) - bv.rank0(lo);
      if (k <= cnt0) {
        lo = bv.rank0(lo);
        hi = bv.rank0(hi);
      } else {
        k -= cnt0;
        val |= (1 << d);
        lo = this.zeros[d] + bv.rank1(lo);
        hi = this.zeros[d] + bv.rank1(hi);
      }
    }
    return val;
  }

  // Count values in [vl, vr] within index range [l, r]
  countRange(l: number, r: number, vl: number, vr: number): number {
    return this.countLess(l, r, vr + 1) - this.countLess(l, r, vl);
  }
}
