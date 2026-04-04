/** MinHash: locality-sensitive hashing for Jaccard similarity estimation */
export class MinHash {
  private readonly numHashes: number;
  private readonly hashFns: Array<(x: number) => number>;
  private static readonly LARGE_PRIME = 2_147_483_647; // 2^31 - 1

  constructor(numHashes = 128) {
    this.numHashes = numHashes;
    // Generate random hash function parameters a, b for (ax+b) mod p
    const rng = mulberry32(42);
    this.hashFns = Array.from({ length: numHashes }, () => {
      const a = Math.floor(rng() * (MinHash.LARGE_PRIME - 1)) + 1;
      const b = Math.floor(rng() * MinHash.LARGE_PRIME);
      return (x: number) => ((a * x + b) % MinHash.LARGE_PRIME);
    });
  }

  /** Compute MinHash signature for a set of string elements */
  signature(items: Set<string>): number[] {
    const sig = new Array<number>(this.numHashes).fill(Infinity);
    for (const item of items) {
      const h = fnv1a(item);
      for (let i = 0; i < this.numHashes; i++) {
        const val = this.hashFns[i](h);
        if (val < sig[i]) sig[i] = val;
      }
    }
    return sig;
  }

  /** Estimate Jaccard similarity from two MinHash signatures */
  estimateSimilarity(sig1: number[], sig2: number[]): number {
    let matches = 0;
    for (let i = 0; i < this.numHashes; i++) {
      if (sig1[i] === sig2[i]) matches++;
    }
    return matches / this.numHashes;
  }
}

/** FNV-1a 32-bit hash for strings */
function fnv1a(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = (h * 16777619) >>> 0;
  }
  return h;
}

/** Mulberry32 PRNG for reproducible randomness */
function mulberry32(seed: number): () => number {
  return () => {
    seed += 0x6d2b79f5;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
