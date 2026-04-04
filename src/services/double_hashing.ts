// Double hashing: open-addressing with two hash functions to reduce clustering

export class DoubleHashing<V = unknown> {
  private keys: (string | null)[];
  private values: (V | undefined)[];
  private deleted: boolean[];
  private count = 0;
  private capacity: number;

  constructor(initialCapacity = 17) {
    // Use prime capacity for better distribution
    this.capacity = this.nextPrime(initialCapacity);
    this.keys = new Array(this.capacity).fill(null);
    this.values = new Array(this.capacity).fill(undefined);
    this.deleted = new Array(this.capacity).fill(false);
  }

  private nextPrime(n: number): number {
    const isPrime = (x: number) => {
      if (x < 2) return false;
      for (let i = 2; i * i <= x; i++) if (x % i === 0) return false;
      return true;
    };
    while (!isPrime(n)) n++;
    return n;
  }

  private h1(key: string): number {
    let h = 2166136261;
    for (let i = 0; i < key.length; i++) {
      h ^= key.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h % this.capacity;
  }

  /** Secondary hash: must be coprime with capacity (use prime-1) */
  private h2(key: string): number {
    let h = 5381;
    for (let i = 0; i < key.length; i++) {
      h = (Math.imul(h, 33) ^ key.charCodeAt(i)) >>> 0;
    }
    const step = (h % (this.capacity - 1)) + 1;
    return step;
  }

  private probe(key: string): { found: number; empty: number; firstDeleted: number } {
    const start = this.h1(key);
    const step = this.h2(key);
    let firstDeleted = -1;
    for (let i = 0; i < this.capacity; i++) {
      const pos = (start + i * step) % this.capacity;
      if (this.keys[pos] === null && !this.deleted[pos]) {
        return { found: -1, empty: pos, firstDeleted };
      }
      if (this.deleted[pos] && firstDeleted === -1) firstDeleted = pos;
      if (this.keys[pos] === key && !this.deleted[pos]) {
        return { found: pos, empty: -1, firstDeleted };
      }
    }
    return { found: -1, empty: -1, firstDeleted };
  }

  private resize(): void {
    const oldKeys = this.keys;
    const oldVals = this.values;
    const oldDel = this.deleted;
    const oldCap = this.capacity;
    this.capacity = this.nextPrime(oldCap * 2);
    this.keys = new Array(this.capacity).fill(null);
    this.values = new Array(this.capacity).fill(undefined);
    this.deleted = new Array(this.capacity).fill(false);
    this.count = 0;
    for (let i = 0; i < oldCap; i++) {
      if (oldKeys[i] !== null && !oldDel[i]) {
        this.set(oldKeys[i]!, oldVals[i] as V);
      }
    }
  }

  set(key: string, value: V): void {
    if (this.count >= this.capacity * 0.6) this.resize();
    const { found, empty, firstDeleted } = this.probe(key);
    if (found !== -1) { this.values[found] = value; return; }
    const pos = firstDeleted !== -1 ? firstDeleted : empty;
    if (pos === -1) { this.resize(); this.set(key, value); return; }
    this.keys[pos] = key;
    this.values[pos] = value;
    this.deleted[pos] = false;
    this.count++;
  }

  get(key: string): V | undefined {
    const { found } = this.probe(key);
    return found === -1 ? undefined : this.values[found];
  }

  has(key: string): boolean {
    return this.probe(key).found !== -1;
  }

  delete(key: string): boolean {
    const { found } = this.probe(key);
    if (found === -1) return false;
    this.deleted[found] = true;
    this.keys[found] = null;
    this.count--;
    return true;
  }

  get size(): number { return this.count; }
}
