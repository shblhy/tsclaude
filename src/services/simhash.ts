/**
 * SimHash - Locality Sensitive Hashing for near-duplicate detection.
 * Produces a fingerprint such that similar documents have similar hashes
 * (low Hamming distance). Used by Google to detect near-duplicate web pages.
 *
 * Algorithm:
 * 1. Tokenize document into weighted features (words)
 * 2. Hash each feature into a b-bit hash
 * 3. For each bit position, sum up weights: +w if bit=1, -w if bit=0
 * 4. Final hash bit = 1 if sum > 0, else 0
 */

const BITS = 64;

/** Simple FNV-1a hash for a string, returns a 64-bit BigInt */
function fnv1a64(str: string): bigint {
  let hash = 14695981039346656037n; // FNV offset basis
  const FNV_PRIME = 1099511628211n;
  const MASK = (1n << 64n) - 1n;
  for (let i = 0; i < str.length; i++) {
    hash ^= BigInt(str.charCodeAt(i));
    hash = (hash * FNV_PRIME) & MASK;
  }
  return hash;
}

export class SimHash {
  private bits: number;

  constructor(bits: number = BITS) {
    this.bits = bits;
  }

  /**
   * Compute the SimHash fingerprint for a document.
   * @param text - input document
   * @returns b-bit BigInt fingerprint
   */
  hash(text: string): bigint {
    const tokens = this._tokenize(text);
    const v = new Array<number>(this.bits).fill(0);

    for (const [token, weight] of tokens) {
      const h = fnv1a64(token);
      for (let i = 0; i < this.bits; i++) {
        const bit = (h >> BigInt(i)) & 1n;
        v[i] += bit === 1n ? weight : -weight;
      }
    }

    let fingerprint = 0n;
    for (let i = 0; i < this.bits; i++) {
      if (v[i] > 0) fingerprint |= 1n << BigInt(i);
    }
    return fingerprint;
  }

  /** Tokenize text into (token, weight) pairs. Default weight = 1. */
  private _tokenize(text: string): Map<string, number> {
    const tokens = new Map<string, number>();
    const words = text.toLowerCase().split(/\W+/).filter((w) => w.length > 0);
    for (const word of words) {
      tokens.set(word, (tokens.get(word) ?? 0) + 1);
    }
    return tokens;
  }
}

/**
 * Compute Hamming distance between two BigInt hashes.
 * @returns number of differing bits
 */
export function hammingDistance(a: bigint, b: bigint): number {
  let diff = a ^ b;
  let count = 0;
  while (diff > 0n) {
    count += Number(diff & 1n);
    diff >>= 1n;
  }
  return count;
}
