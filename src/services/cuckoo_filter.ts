/**
 * Cuckoo Filter: space-efficient probabilistic data structure supporting
 * insert, lookup, and delete operations with low false positive rate.
 * Based on: Fan et al. "Cuckoo Filter: Practically Better Than Bloom" (CoNEXT 2014)
 *
 * Uses fingerprinting + cuckoo hashing with 2 hash functions.
 * Time: O(1) amortized  Space: O(n * fingerprint_size)
 * False positive rate: ~3% for 8-bit fingerprints with bucket size 4
 */

const BUCKET_SIZE = 4;
const MAX_KICKS = 500;
const FINGERPRINT_BITS = 8;
const FP_MASK = (1 << FINGERPRINT_BITS) - 1; // 255

function hashStr(s: string, seed: number): number {
  let h = seed ^ 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = (Math.imul(h, 0x01000193)) >>> 0;
  }
  return h;
}

function fingerprint(s: string): number {
  const fp = hashStr(s, 0xdeadbeef) & FP_MASK;
  return fp === 0 ? 1 : fp; // fingerprint must be non-zero
}

function altIndex(index: number, fp: number, numBuckets: number): number {
  // alt = index XOR hash(fingerprint)
  const h = hashStr(String(fp), 0xcafebabe) >>> 0;
  return ((index ^ h) >>> 0) % numBuckets;
}

export class CuckooFilter {
  private buckets: number[][];
  private numBuckets: number;
  private _size: number = 0;

  constructor(capacity: number) {
    // Number of buckets = capacity / bucket_size, rounded up to power of 2
    let nb = Math.max(1, Math.ceil(capacity / BUCKET_SIZE));
    // Round up to power of 2
    let pow2 = 1;
    while (pow2 < nb) pow2 *= 2;
    this.numBuckets = pow2;
    this.buckets = Array.from({ length: this.numBuckets }, () =>
      new Array(BUCKET_SIZE).fill(0)
    );
  }

  private bucketIndex(s: string): number {
    return hashStr(s, 0x1234) % this.numBuckets;
  }

  insert(item: string): boolean {
    const fp = fingerprint(item);
    const i1 = this.bucketIndex(item);
    const i2 = altIndex(i1, fp, this.numBuckets);

    // Try to insert in i1
    for (let j = 0; j < BUCKET_SIZE; j++) {
      if (this.buckets[i1][j] === 0) {
        this.buckets[i1][j] = fp;
        this._size++;
        return true;
      }
    }
    // Try to insert in i2
    for (let j = 0; j < BUCKET_SIZE; j++) {
      if (this.buckets[i2][j] === 0) {
        this.buckets[i2][j] = fp;
        this._size++;
        return true;
      }
    }

    // Must relocate existing items (cuckoo kicks)
    let idx = Math.random() < 0.5 ? i1 : i2;
    let curFp = fp;
    for (let n = 0; n < MAX_KICKS; n++) {
      const j = Math.floor(Math.random() * BUCKET_SIZE);
      const evicted = this.buckets[idx][j];
      this.buckets[idx][j] = curFp;
      curFp = evicted;
      idx = altIndex(idx, curFp, this.numBuckets);
      for (let k = 0; k < BUCKET_SIZE; k++) {
        if (this.buckets[idx][k] === 0) {
          this.buckets[idx][k] = curFp;
          this._size++;
          return true;
        }
      }
    }

    // Filter is too full
    return false;
  }

  contains(item: string): boolean {
    const fp = fingerprint(item);
    const i1 = this.bucketIndex(item);
    const i2 = altIndex(i1, fp, this.numBuckets);

    for (let j = 0; j < BUCKET_SIZE; j++) {
      if (this.buckets[i1][j] === fp) return true;
    }
    for (let j = 0; j < BUCKET_SIZE; j++) {
      if (this.buckets[i2][j] === fp) return true;
    }
    return false;
  }

  delete(item: string): boolean {
    const fp = fingerprint(item);
    const i1 = this.bucketIndex(item);
    const i2 = altIndex(i1, fp, this.numBuckets);

    for (let j = 0; j < BUCKET_SIZE; j++) {
      if (this.buckets[i1][j] === fp) {
        this.buckets[i1][j] = 0;
        this._size--;
        return true;
      }
    }
    for (let j = 0; j < BUCKET_SIZE; j++) {
      if (this.buckets[i2][j] === fp) {
        this.buckets[i2][j] = 0;
        this._size--;
        return true;
      }
    }
    return false;
  }

  size(): number { return this._size; }
  loadFactor(): number { return this._size / (this.numBuckets * BUCKET_SIZE); }
}
