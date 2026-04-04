/** Robin Hood hashing: open addressing with backward shift deletion and probe length balancing */

interface Slot<K, V> {
  key: K;
  value: V;
  dist: number; // probe distance from ideal slot
}

export class RobinHoodHashMap<K, V> {
  private slots: Array<Slot<K, V> | null>;
  private capacity: number;
  private _size = 0;
  private readonly loadFactor = 0.7;

  constructor(initialCapacity = 16) {
    this.capacity = Math.max(initialCapacity, 4);
    this.slots = new Array(this.capacity).fill(null);
  }

  get size(): number { return this._size; }

  private hash(key: K): number {
    const s = String(key);
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = (h * 16777619) >>> 0;
    }
    return h % this.capacity;
  }

  get(key: K): V | undefined {
    let idx = this.hash(key);
    let dist = 0;
    while (true) {
      const slot = this.slots[idx];
      if (slot === null || slot.dist < dist) return undefined;
      if (slot.key === key) return slot.value;
      dist++;
      idx = (idx + 1) % this.capacity;
    }
  }

  has(key: K): boolean { return this.get(key) !== undefined; }

  set(key: K, value: V): void {
    if ((this._size + 1) / this.capacity > this.loadFactor) this.resize();
    let idx = this.hash(key);
    let incoming: Slot<K, V> = { key, value, dist: 0 };
    while (true) {
      const slot = this.slots[idx];
      if (slot === null) {
        this.slots[idx] = incoming;
        this._size++;
        return;
      }
      if (slot.key === key) { slot.value = value; return; } // update
      // Robin Hood: steal from rich (low dist), give to poor (high dist)
      if (incoming.dist > slot.dist) {
        this.slots[idx] = incoming;
        incoming = slot;
      }
      incoming.dist++;
      idx = (idx + 1) % this.capacity;
    }
  }

  delete(key: K): boolean {
    let idx = this.hash(key);
    let dist = 0;
    while (true) {
      const slot = this.slots[idx];
      if (slot === null || slot.dist < dist) return false;
      if (slot.key === key) {
        // Backward shift deletion
        this.slots[idx] = null;
        this._size--;
        let prev = idx;
        let next = (idx + 1) % this.capacity;
        while (this.slots[next] !== null && this.slots[next]!.dist > 0) {
          this.slots[prev] = this.slots[next];
          this.slots[prev]!.dist--;
          this.slots[next] = null;
          prev = next;
          next = (next + 1) % this.capacity;
        }
        return true;
      }
      dist++;
      idx = (idx + 1) % this.capacity;
    }
  }

  private resize(): void {
    const old = this.slots;
    this.capacity *= 2;
    this.slots = new Array(this.capacity).fill(null);
    this._size = 0;
    for (const slot of old) {
      if (slot !== null) this.set(slot.key, slot.value);
    }
  }
}
