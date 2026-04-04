// Linear probing hash table: simplest open-addressing scheme

export class LinearProbingHash<V = unknown> {
  private keys: (string | null)[];
  private values: (V | undefined)[];
  private count = 0;
  private capacity: number;
  private readonly DELETED = Symbol('deleted');
  private deletedFlags: boolean[];

  constructor(initialCapacity = 16) {
    this.capacity = Math.max(initialCapacity, 4);
    this.keys = new Array(this.capacity).fill(null);
    this.values = new Array(this.capacity).fill(undefined);
    this.deletedFlags = new Array(this.capacity).fill(false);
  }

  private hash(key: string): number {
    let h = 5381;
    for (let i = 0; i < key.length; i++) {
      h = Math.imul((h << 5) + h, 1) + key.charCodeAt(i) >>> 0;
    }
    return h % this.capacity;
  }

  private resize(): void {
    const oldKeys = this.keys;
    const oldVals = this.values;
    const oldDel = this.deletedFlags;
    const oldCap = this.capacity;
    this.capacity = oldCap * 2;
    this.keys = new Array(this.capacity).fill(null);
    this.values = new Array(this.capacity).fill(undefined);
    this.deletedFlags = new Array(this.capacity).fill(false);
    this.count = 0;
    for (let i = 0; i < oldCap; i++) {
      if (oldKeys[i] !== null && !oldDel[i]) {
        this.set(oldKeys[i]!, oldVals[i] as V);
      }
    }
  }

  set(key: string, value: V): void {
    if (this.count >= this.capacity * 0.7) this.resize();
    let idx = this.hash(key);
    let firstDeleted = -1;
    for (let i = 0; i < this.capacity; i++) {
      const pos = (idx + i) % this.capacity;
      if (this.keys[pos] === null && !this.deletedFlags[pos]) {
        const insertAt = firstDeleted !== -1 ? firstDeleted : pos;
        this.keys[insertAt] = key;
        this.values[insertAt] = value;
        this.deletedFlags[insertAt] = false;
        this.count++;
        return;
      }
      if (this.deletedFlags[pos] && firstDeleted === -1) firstDeleted = pos;
      if (this.keys[pos] === key && !this.deletedFlags[pos]) {
        this.values[pos] = value;
        return;
      }
    }
    this.resize();
    this.set(key, value);
  }

  private find(key: string): number {
    let idx = this.hash(key);
    for (let i = 0; i < this.capacity; i++) {
      const pos = (idx + i) % this.capacity;
      if (this.keys[pos] === null && !this.deletedFlags[pos]) return -1;
      if (this.keys[pos] === key && !this.deletedFlags[pos]) return pos;
    }
    return -1;
  }

  get(key: string): V | undefined {
    const pos = this.find(key);
    return pos === -1 ? undefined : this.values[pos];
  }

  has(key: string): boolean {
    return this.find(key) !== -1;
  }

  delete(key: string): boolean {
    const pos = this.find(key);
    if (pos === -1) return false;
    this.deletedFlags[pos] = true;
    this.keys[pos] = null;
    this.count--;
    return true;
  }

  get size(): number { return this.count; }

  /** Load factor */
  get loadFactor(): number { return this.count / this.capacity; }
}
