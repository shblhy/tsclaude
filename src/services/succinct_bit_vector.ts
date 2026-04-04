// Succinct bit vector: space-efficient bit array with O(1) rank/select
// Uses precomputed popcount blocks for O(1) rank queries

export class SuccinctBitVector {
  private bits: Uint32Array;
  private rankBlocks: Uint32Array; // cumulative popcount per 32-bit block
  private readonly length: number;
  private _popcount = 0;

  constructor(bits: boolean[] | Uint8Array | number[]) {
    this.length = bits.length;
    const words = Math.ceil(bits.length / 32);
    this.bits = new Uint32Array(words);

    for (let i = 0; i < bits.length; i++) {
      if (bits[i]) this.bits[i >> 5] |= 1 << (i & 31);
    }

    this.rankBlocks = new Uint32Array(words + 1);
    for (let i = 0; i < words; i++) {
      this.rankBlocks[i + 1] = this.rankBlocks[i] + this.popcountWord(this.bits[i]);
    }
    this._popcount = this.rankBlocks[words];
  }

  private popcountWord(n: number): number {
    n = n >>> 0;
    n -= (n >> 1) & 0x55555555;
    n = (n & 0x33333333) + ((n >> 2) & 0x33333333);
    n = (n + (n >> 4)) & 0x0f0f0f0f;
    return Math.imul(n, 0x01010101) >>> 24;
  }

  /** Get bit at position i */
  get(i: number): boolean {
    return !!(this.bits[i >> 5] & (1 << (i & 31)));
  }

  /** rank1(i): number of 1-bits in [0, i) */
  rank1(i: number): number {
    if (i <= 0) return 0;
    if (i >= this.length) return this._popcount;
    const wordIdx = (i - 1) >> 5;
    const bitIdx = (i - 1) & 31;
    const mask = (bitIdx === 31) ? 0xFFFFFFFF : (1 << (bitIdx + 1)) - 1;
    return this.rankBlocks[wordIdx] + this.popcountWord(this.bits[wordIdx] & mask);
  }

  /** rank0(i): number of 0-bits in [0, i) */
  rank0(i: number): number {
    return i - this.rank1(i);
  }

  /** select1(k): position of k-th 1-bit (1-indexed) */
  select1(k: number): number {
    if (k <= 0 || k > this._popcount) return -1;
    // Binary search on rankBlocks
    let lo = 0, hi = this.bits.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.rankBlocks[mid + 1] >= k) hi = mid;
      else lo = mid + 1;
    }
    let word = this.bits[lo];
    let remaining = k - this.rankBlocks[lo];
    for (let bit = 0; bit < 32; bit++) {
      if (word & 1) { remaining--; if (remaining === 0) return lo * 32 + bit; }
      word >>= 1;
    }
    return -1;
  }

  /** select0(k): position of k-th 0-bit (1-indexed) */
  select0(k: number): number {
    if (k <= 0) return -1;
    let count = 0;
    for (let i = 0; i < this.length; i++) {
      if (!this.get(i)) { count++; if (count === k) return i; }
    }
    return -1;
  }

  get size(): number { return this.length; }
  get popcount(): number { return this._popcount; }
}
