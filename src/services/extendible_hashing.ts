// Extendible hashing: dynamic hash table that grows without full rehash

interface Bucket {
  localDepth: number;
  entries: Map<string, unknown>;
}

export class ExtendibleHashing<V = unknown> {
  private globalDepth: number = 1;
  private directory: Bucket[];
  private readonly bucketSize: number;
  private totalItems = 0;

  constructor(bucketSize = 4) {
    this.bucketSize = Math.max(bucketSize, 2);
    const b0: Bucket = { localDepth: 1, entries: new Map() };
    const b1: Bucket = { localDepth: 1, entries: new Map() };
    this.directory = [b0, b1];
  }

  private hashKey(key: string): number {
    let h = 2166136261;
    for (let i = 0; i < key.length; i++) {
      h ^= key.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h;
  }

  private getDirIndex(key: string): number {
    return this.hashKey(key) & ((1 << this.globalDepth) - 1);
  }

  private splitBucket(targetIdx: number): void {
    const bucket = this.directory[targetIdx];
    if (bucket.localDepth >= 24) return; // too deep, skip

    const oldLocalDepth = bucket.localDepth;

    if (oldLocalDepth === this.globalDepth) {
      if (this.globalDepth >= 24) return;
      const oldSize = 1 << this.globalDepth;
      const newSize = oldSize * 2;
      const newDir: Bucket[] = new Array(newSize);
      const oldMask = oldSize - 1;
      for (let i = 0; i < newSize; i++) newDir[i] = this.directory[i & oldMask];
      this.directory = newDir;
      this.globalDepth++;
    }

    const newLocalDepth = oldLocalDepth + 1;
    const bNew0: Bucket = { localDepth: newLocalDepth, entries: new Map() };
    const bNew1: Bucket = { localDepth: newLocalDepth, entries: new Map() };
    const splitBit = 1 << oldLocalDepth;

    for (const [k, v] of bucket.entries) {
      if (this.hashKey(k) & splitBit) bNew1.entries.set(k, v);
      else bNew0.entries.set(k, v);
    }

    // Update ALL directory entries pointing to this bucket
    for (let i = 0; i < this.directory.length; i++) {
      if (this.directory[i] === bucket) {
        this.directory[i] = (i & splitBit) ? bNew1 : bNew0;
      }
    }
  }

  set(key: string, value: V): void {
    let tries = 0;
    while (tries++ < 50) {
      const idx = this.getDirIndex(key);
      const bucket = this.directory[idx];
      if (bucket.entries.has(key)) {
        bucket.entries.set(key, value);
        return; // update, no count change
      }
      if (bucket.entries.size < this.bucketSize) {
        bucket.entries.set(key, value);
        this.totalItems++;
        return;
      }
      const prevBucket = bucket;
      this.splitBucket(idx);
      // If split failed (same bucket still), force insert
      if (this.directory[this.getDirIndex(key)] === prevBucket) {
        prevBucket.entries.set(key, value);
        this.totalItems++;
        return;
      }
    }
    // Fallback
    const idx = this.getDirIndex(key);
    if (!this.directory[idx].entries.has(key)) this.totalItems++;
    this.directory[idx].entries.set(key, value);
  }

  get(key: string): V | undefined {
    return this.directory[this.getDirIndex(key)].entries.get(key) as V | undefined;
  }

  has(key: string): boolean {
    return this.directory[this.getDirIndex(key)].entries.has(key);
  }

  delete(key: string): boolean {
    const deleted = this.directory[this.getDirIndex(key)].entries.delete(key);
    if (deleted) this.totalItems--;
    return deleted;
  }

  get size(): number { return this.totalItems; }
  get depth(): number { return this.globalDepth; }
}
