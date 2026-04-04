/**
 * Cuckoo Hashing implementation.
 * Uses two hash tables with two hash functions.
 * Average O(1) lookup and insertion, O(1) worst-case lookup.
 */

function hash1(key: string, size: number): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = (h * 0x01000193) >>> 0;
  }
  return h % size;
}

function hash2(key: string, size: number): number {
  let h = 0x5a7b3c2d;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = ((h << 5) + h + key.charCodeAt(i)) >>> 0;
  }
  return h % size;
}

interface Entry<K, V> {
  key: K;
  value: V;
}

export class CuckooHashMap<K, V> {
  private table1: Array<Entry<K, V> | null>;
  private table2: Array<Entry<K, V> | null>;
  private capacity: number;
  private count: number;
  private readonly MAX_LOOP = 32;

  constructor(initialCapacity = 16) {
    this.capacity = initialCapacity;
    this.table1 = new Array(this.capacity).fill(null);
    this.table2 = new Array(this.capacity).fill(null);
    this.count = 0;
  }

  private keyToString(key: K): string {
    return String(key);
  }

  private h1(key: K): number {
    return hash1(this.keyToString(key), this.capacity);
  }

  private h2(key: K): number {
    return hash2(this.keyToString(key), this.capacity);
  }

  get(key: K): V | undefined {
    const ks = this.keyToString(key);
    const i1 = hash1(ks, this.capacity);
    if (this.table1[i1] !== null && this.keyToString(this.table1[i1]!.key) === ks) {
      return this.table1[i1]!.value;
    }
    const i2 = hash2(ks, this.capacity);
    if (this.table2[i2] !== null && this.keyToString(this.table2[i2]!.key) === ks) {
      return this.table2[i2]!.value;
    }
    return undefined;
  }

  has(key: K): boolean {
    return this.get(key) !== undefined;
  }

  set(key: K, value: V): void {
    // Update existing
    const ks = this.keyToString(key);
    const i1 = hash1(ks, this.capacity);
    if (this.table1[i1] !== null && this.keyToString(this.table1[i1]!.key) === ks) {
      this.table1[i1]!.value = value;
      return;
    }
    const i2 = hash2(ks, this.capacity);
    if (this.table2[i2] !== null && this.keyToString(this.table2[i2]!.key) === ks) {
      this.table2[i2]!.value = value;
      return;
    }
    this.count++;
    this.insert({ key, value });
  }

  private insert(entry: Entry<K, V>): void {
    let cur = entry;
    for (let i = 0; i < this.MAX_LOOP; i++) {
      const i1 = this.h1(cur.key);
      if (this.table1[i1] === null) {
        this.table1[i1] = cur;
        return;
      }
      const displaced = this.table1[i1]!;
      this.table1[i1] = cur;
      cur = displaced;

      const i2 = this.h2(cur.key);
      if (this.table2[i2] === null) {
        this.table2[i2] = cur;
        return;
      }
      const displaced2 = this.table2[i2]!;
      this.table2[i2] = cur;
      cur = displaced2;
    }
    // Cycle detected, rehash
    this.rehash();
    this.insertDirect(cur);
  }

  private insertDirect(entry: Entry<K, V>): void {
    for (let i = 0; i < this.MAX_LOOP * 2; i++) {
      const i1 = this.h1(entry.key);
      if (this.table1[i1] === null) {
        this.table1[i1] = entry;
        return;
      }
      const displaced = this.table1[i1]!;
      this.table1[i1] = entry;
      entry = displaced;

      const i2 = this.h2(entry.key);
      if (this.table2[i2] === null) {
        this.table2[i2] = entry;
        return;
      }
      const displaced2 = this.table2[i2]!;
      this.table2[i2] = entry;
      entry = displaced2;
    }
    // If still can't insert, just use table1
    this.table1[this.h1(entry.key)] = entry;
  }

  private rehash(): void {
    const old1 = this.table1;
    const old2 = this.table2;
    this.capacity *= 2;
    this.table1 = new Array(this.capacity).fill(null);
    this.table2 = new Array(this.capacity).fill(null);
    for (const entry of old1) {
      if (entry !== null) this.insertDirect(entry);
    }
    for (const entry of old2) {
      if (entry !== null) this.insertDirect(entry);
    }
  }

  delete(key: K): boolean {
    const ks = this.keyToString(key);
    const i1 = hash1(ks, this.capacity);
    if (this.table1[i1] !== null && this.keyToString(this.table1[i1]!.key) === ks) {
      this.table1[i1] = null;
      this.count--;
      return true;
    }
    const i2 = hash2(ks, this.capacity);
    if (this.table2[i2] !== null && this.keyToString(this.table2[i2]!.key) === ks) {
      this.table2[i2] = null;
      this.count--;
      return true;
    }
    return false;
  }

  size(): number {
    return this.count;
  }
}
