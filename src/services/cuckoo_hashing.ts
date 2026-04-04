/** Cuckoo hashing: O(1) worst-case lookup using two hash tables */

const MAX_KICKS = 500;

export class CuckooHashTable<K, V> {
  private table1: Array<[K, V] | undefined>;
  private table2: Array<[K, V] | undefined>;
  private capacity: number;
  private _size = 0;

  constructor(initialCapacity = 16) {
    this.capacity = initialCapacity;
    this.table1 = new Array(initialCapacity);
    this.table2 = new Array(initialCapacity);
  }

  get size(): number { return this._size; }

  private h1(key: K): number {
    const s = String(key);
    let h = 0x9e3779b9;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 1540483477) >>> 0; }
    return h % this.capacity;
  }

  private h2(key: K): number {
    const s = String(key);
    let h = 0x6b43a9b5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; }
    return h % this.capacity;
  }

  get(key: K): V | undefined {
    const i1 = this.h1(key);
    if (this.table1[i1] !== undefined && this.table1[i1]![0] === key) return this.table1[i1]![1];
    const i2 = this.h2(key);
    if (this.table2[i2] !== undefined && this.table2[i2]![0] === key) return this.table2[i2]![1];
    return undefined;
  }

  has(key: K): boolean { return this.get(key) !== undefined; }

  set(key: K, value: V): void {
    // Update existing
    const i1 = this.h1(key);
    if (this.table1[i1] !== undefined && this.table1[i1]![0] === key) { this.table1[i1] = [key, value]; return; }
    const i2 = this.h2(key);
    if (this.table2[i2] !== undefined && this.table2[i2]![0] === key) { this.table2[i2] = [key, value]; return; }

    this._size++;
    let cur: [K, V] = [key, value];
    for (let kick = 0; kick < MAX_KICKS; kick++) {
      const idx1 = this.h1(cur[0]);
      if (this.table1[idx1] === undefined) { this.table1[idx1] = cur; return; }
      const evicted = this.table1[idx1]!;
      this.table1[idx1] = cur;
      cur = evicted;

      const idx2 = this.h2(cur[0]);
      if (this.table2[idx2] === undefined) { this.table2[idx2] = cur; return; }
      const evicted2 = this.table2[idx2]!;
      this.table2[idx2] = cur;
      cur = evicted2;
    }
    // Rehash
    this._size--;
    this.rehash();
    this.set(cur[0], cur[1]);
  }

  delete(key: K): boolean {
    const i1 = this.h1(key);
    if (this.table1[i1] !== undefined && this.table1[i1]![0] === key) {
      this.table1[i1] = undefined; this._size--; return true;
    }
    const i2 = this.h2(key);
    if (this.table2[i2] !== undefined && this.table2[i2]![0] === key) {
      this.table2[i2] = undefined; this._size--; return true;
    }
    return false;
  }

  private rehash(): void {
    const old1 = this.table1;
    const old2 = this.table2;
    this.capacity *= 2;
    this.table1 = new Array(this.capacity);
    this.table2 = new Array(this.capacity);
    this._size = 0;
    for (const entry of [...old1, ...old2]) {
      if (entry !== undefined) this.set(entry[0], entry[1]);
    }
  }
}
