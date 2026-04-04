// Quadratic probing hash table: reduces primary clustering with quadratic probe sequence

export class QuadraticProbingHash<V = unknown> {
  private keys: (string | null)[];
  private values: (V | undefined)[];
  private deleted: boolean[];
  private count = 0;
  private capacity: number;

  constructor(initialCapacity = 16) {
    // Capacity must be power of 2 or prime for quadratic probing to work
    this.capacity = this.nextPow2(Math.max(initialCapacity, 8));
    this.keys = new Array(this.capacity).fill(null);
    this.values = new Array(this.capacity).fill(undefined);
    this.deleted = new Array(this.capacity).fill(false);
  }

  private nextPow2(n: number): number {
    let p = 1;
    while (p < n) p <<= 1;
    return p;
  }

  private hash(key: string): number {
    let h = 2166136261;
    for (let i = 0; i < key.length; i++) {
      h ^= key.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h & (this.capacity - 1);
  }

  private resize(): void {
    const oldKeys = [...this.keys];
    const oldVals = [...this.values];
    const oldDel = [...this.deleted];
    const oldCap = this.capacity;
    this.capacity = oldCap * 2;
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

  private probe(key: string): { found: number; insert: number } {
    const start = this.hash(key);
    let firstAvail = -1;
    for (let i = 0; i < this.capacity; i++) {
      // Quadratic probe: h(k) + c1*i + c2*i^2 with c1=c2=0.5 (Knuth's variant)
      // For pow2 table: pos = (start + i*(i+1)/2) & (cap-1)
      const pos = (start + ((i * (i + 1)) >> 1)) & (this.capacity - 1);
      if (this.keys[pos] === null && !this.deleted[pos]) {
        if (firstAvail === -1) firstAvail = pos;
        return { found: -1, insert: firstAvail };
      }
      if (this.deleted[pos] && firstAvail === -1) firstAvail = pos;
      if (this.keys[pos] === key && !this.deleted[pos]) {
        return { found: pos, insert: -1 };
      }
    }
    return { found: -1, insert: firstAvail };
  }

  set(key: string, value: V): void {
    if (this.count >= this.capacity * 0.5) this.resize();
    const { found, insert } = this.probe(key);
    if (found !== -1) { this.values[found] = value; return; }
    if (insert === -1) { this.resize(); this.set(key, value); return; }
    this.keys[insert] = key;
    this.values[insert] = value;
    this.deleted[insert] = false;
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
  get loadFactor(): number { return this.count / this.capacity; }
}
