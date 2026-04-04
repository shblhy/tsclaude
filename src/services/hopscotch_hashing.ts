// Hopscotch hashing: open-addressing with neighborhood-based collision resolution
// Each key is kept within H slots of its home position

const H = 8; // neighborhood size

interface Slot<V> {
  key: string | null;
  value: V | undefined;
  hop: number; // bitmap: bit i means slot i+offset has an entry from this home
}

export class HopscotchHashing<V = unknown> {
  private table: Slot<V>[];
  private count = 0;
  private capacity: number;

  constructor(initialCapacity = 16) {
    this.capacity = Math.max(initialCapacity, H * 2);
    this.table = Array.from({ length: this.capacity }, () => ({
      key: null, value: undefined, hop: 0
    }));
  }

  private hash(key: string): number {
    let h = 2166136261;
    for (let i = 0; i < key.length; i++) {
      h ^= key.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h % this.capacity;
  }

  private resize(): void {
    const old = this.table;
    const oldCap = this.capacity;
    this.capacity = oldCap * 2;
    this.table = Array.from({ length: this.capacity }, () => ({
      key: null, value: undefined, hop: 0
    }));
    this.count = 0;
    for (const slot of old) {
      if (slot.key !== null) this.set(slot.key, slot.value as V);
    }
  }

  set(key: string, value: V): void {
    if (this.count > this.capacity * 0.75) this.resize();

    const home = this.hash(key);

    // Check if key exists in neighborhood
    for (let i = 0; i < H; i++) {
      const idx = (home + i) % this.capacity;
      if (this.table[idx].key === key) {
        this.table[idx].value = value;
        return;
      }
    }

    // Find empty slot by linear probing
    let free = home;
    let dist = 0;
    while (dist < this.capacity && this.table[free].key !== null) {
      free = (free + 1) % this.capacity;
      dist++;
    }
    if (dist >= this.capacity) { this.resize(); this.set(key, value); return; }

    // Move free slot closer to home via hopscotch swaps
    while (dist >= H) {
      let moved = false;
      for (let d = H - 1; d >= 1; d--) {
        const prev = (free - d + this.capacity) % this.capacity;
        const prevHome = this.hash(this.table[prev].key ?? '');
        const prevDist = (free - prevHome + this.capacity) % this.capacity;
        if (prevDist < H) {
          // Swap prev into free
          this.table[free].key = this.table[prev].key;
          this.table[free].value = this.table[prev].value;
          this.table[prev].key = null;
          this.table[prev].value = undefined;
          free = prev;
          dist -= d;
          moved = true;
          break;
        }
      }
      if (!moved) { this.resize(); this.set(key, value); return; }
    }

    this.table[free].key = key;
    this.table[free].value = value;
    this.count++;
  }

  get(key: string): V | undefined {
    const home = this.hash(key);
    for (let i = 0; i < H; i++) {
      const idx = (home + i) % this.capacity;
      if (this.table[idx].key === key) return this.table[idx].value;
    }
    return undefined;
  }

  has(key: string): boolean {
    return this.get(key) !== undefined || (() => {
      const home = this.hash(key);
      for (let i = 0; i < H; i++) {
        if (this.table[(home + i) % this.capacity].key === key) return true;
      }
      return false;
    })();
  }

  delete(key: string): boolean {
    const home = this.hash(key);
    for (let i = 0; i < H; i++) {
      const idx = (home + i) % this.capacity;
      if (this.table[idx].key === key) {
        this.table[idx].key = null;
        this.table[idx].value = undefined;
        this.count--;
        return true;
      }
    }
    return false;
  }

  get size(): number { return this.count; }
}
