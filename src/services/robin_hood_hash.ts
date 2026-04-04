/**
 * Robin Hood Hashing - open addressing with Robin Hood displacement.
 * Reduces variance by stealing from rich (low probe count) entries
 * to give to poor (high probe count) entries.
 * Average O(1) operations with very low variance.
 */

function fnvHash(key: string, capacity: number): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return ((h >>> 0) % capacity + capacity) % capacity;
}

interface Slot<K, V> {
  key: K;
  value: V;
  probe: number; // probe sequence length (distance from ideal bucket)
}

export class RobinHoodHashMap<K, V> {
  private slots: Array<Slot<K, V> | null>;
  private capacity: number;
  private count: number;
  private readonly LOAD_FACTOR = 0.7;

  constructor(initialCapacity = 16) {
    this.capacity = Math.max(initialCapacity, 16);
    this.slots = new Array(this.capacity).fill(null);
    this.count = 0;
  }

  private keyStr(key: K): string {
    return String(key);
  }

  private idealIndex(key: K): number {
    return fnvHash(this.keyStr(key), this.capacity);
  }

  get(key: K): V | undefined {
    const ks = this.keyStr(key);
    let idx = fnvHash(ks, this.capacity);
    let probe = 0;
    while (true) {
      const slot = this.slots[idx];
      if (slot === null) return undefined;
      // If current slot's probe < our probe, key can't be further
      if (slot.probe < probe) return undefined;
      if (this.keyStr(slot.key) === ks) return slot.value;
      idx = (idx + 1) % this.capacity;
      probe++;
    }
  }

  has(key: K): boolean {
    return this.get(key) !== undefined;
  }

  set(key: K, value: V): void {
    if (this.count >= this.capacity * this.LOAD_FACTOR) {
      this.resize();
    }
    // Check if key already exists
    if (this.has(key)) {
      // Update existing
      const ks = this.keyStr(key);
      let idx = fnvHash(ks, this.capacity);
      let probe = 0;
      while (true) {
        const slot = this.slots[idx];
        if (slot === null || slot.probe < probe) break;
        if (this.keyStr(slot.key) === ks) {
          slot.value = value;
          return;
        }
        idx = (idx + 1) % this.capacity;
        probe++;
      }
      return;
    }
    // Insert new entry
    this.count++;
    let insertKey = key;
    let insertValue = value;
    let probe = 0;
    let idx = this.idealIndex(key);

    while (true) {
      const slot = this.slots[idx];
      if (slot === null) {
        this.slots[idx] = { key: insertKey, value: insertValue, probe };
        return;
      }
      // Robin Hood: steal from rich (smaller probe distance)
      if (slot.probe < probe) {
        const tmpKey = slot.key;
        const tmpValue = slot.value;
        const tmpProbe = slot.probe;
        slot.key = insertKey;
        slot.value = insertValue;
        slot.probe = probe;
        insertKey = tmpKey;
        insertValue = tmpValue;
        probe = tmpProbe;
      }
      idx = (idx + 1) % this.capacity;
      probe++;
    }
  }

  delete(key: K): boolean {
    const ks = this.keyStr(key);
    let idx = fnvHash(ks, this.capacity);
    let probe = 0;
    while (true) {
      const slot = this.slots[idx];
      if (slot === null) return false;
      if (slot.probe < probe) return false;
      if (this.keyStr(slot.key) === ks) {
        // Backward shift deletion
        this.slots[idx] = null;
        this.count--;
        let next = (idx + 1) % this.capacity;
        while (this.slots[next] !== null && this.slots[next]!.probe > 0) {
          this.slots[idx] = { ...this.slots[next]!, probe: this.slots[next]!.probe - 1 };
          this.slots[next] = null;
          idx = next;
          next = (next + 1) % this.capacity;
        }
        return true;
      }
      idx = (idx + 1) % this.capacity;
      probe++;
    }
  }

  private resize(): void {
    const oldSlots = this.slots;
    this.capacity *= 2;
    this.slots = new Array(this.capacity).fill(null);
    this.count = 0;
    for (const slot of oldSlots) {
      if (slot !== null) {
        this.set(slot.key, slot.value);
      }
    }
  }

  size(): number {
    return this.count;
  }
}
