export class BloomFilter {
  private bits: boolean[];
  private hashCount: number;

  constructor(size: number, hashCount: number) {
    this.bits = new Array(size).fill(false);
    this.hashCount = hashCount;
  }

  add(item: string): void {
    for (let i = 0; i < this.hashCount; i++) {
      const index = this.hash(item, i) % this.bits.length;
      this.bits[index] = true;
    }
  }

  contains(item: string): boolean {
    for (let i = 0; i < this.hashCount; i++) {
      const index = this.hash(item, i) % this.bits.length;
      if (!this.bits[index]) return false;
    }
    return true;
  }

  clear(): void {
    this.bits.fill(false);
  }

  private hash(item: string, seed: number): number {
    let hash = seed;
    for (let i = 0; i < item.length; i++) {
      hash = (hash * 31 + item.charCodeAt(i)) >>> 0;
    }
    return hash;
  }
}
