/**
 * BloomFilter - Bloom filter probabilistic data structure
 */

export class BloomFilter {
  private bits: boolean[];
  private size: number;

  constructor(size: number) {
    this.size = size;
    this.bits = new Array(size).fill(false);
  }

  add(item: string): void {
    const hashes = this.getHashes(item);
    for (const hash of hashes) {
      this.bits[hash] = true;
    }
  }

  contains(item: string): boolean {
    const hashes = this.getHashes(item);
    return hashes.every(hash => this.bits[hash]);
  }

  private getHashes(item: string): number[] {
    const hash1 = this.hash(item, 0) % this.size;
    const hash2 = this.hash(item, 1) % this.size;
    const hash3 = this.hash(item, 2) % this.size;
    return [hash1, hash2, hash3];
  }

  private hash(str: string, seed: number): number {
    let hash = seed;
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) & 0x7fffffff;
    }
    return hash;
  }
}
