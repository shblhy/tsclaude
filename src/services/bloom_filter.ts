export class BloomFilter {
  private bits: Uint8Array;
  private numHashes: number;
  private size: number;

  constructor(size: number, numHashes: number) {
    this.size = size;
    this.numHashes = numHashes;
    this.bits = new Uint8Array(Math.ceil(size / 8));
  }

  private hash(value: string, seed: number): number {
    let h = seed * 2654435761;
    for (let i = 0; i < value.length; i++) {
      h ^= value.charCodeAt(i);
      h = (h * 1540483477) >>> 0;
    }
    return h % this.size;
  }

  add(value: string): void {
    for (let i = 0; i < this.numHashes; i++) {
      const pos = this.hash(value, i);
      this.bits[Math.floor(pos / 8)] |= 1 << pos % 8;
    }
  }

  mightContain(value: string): boolean {
    for (let i = 0; i < this.numHashes; i++) {
      const pos = this.hash(value, i);
      if (!(this.bits[Math.floor(pos / 8)] & (1 << pos % 8))) return false;
    }
    return true;
  }

  estimatedFalsePositiveRate(numItems: number): number {
    return Math.pow(1 - Math.exp(-this.numHashes * numItems / this.size), this.numHashes);
  }
}
