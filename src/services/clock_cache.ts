/**
 * ClockCache 时钟缓存 (Clock/Second-Chance)
 * - 使用循环缓冲区和引用位
 * - O(1) 近似LRU，内存效率高
 */

interface ClockEntry<K, V> {
  key: K;
  value: V;
  referenced: boolean;
}

export class ClockCache<K, V> {
  private slots: Array<ClockEntry<K, V> | null>;
  private hand = 0;
  private map = new Map<K, number>();

  constructor(private capacity: number) {
    this.slots = new Array(capacity).fill(null);
  }

  get(key: K): V | undefined {
    const idx = this.map.get(key);
    if (idx === undefined) return undefined;
    const entry = this.slots[idx];
    if (!entry) return undefined;
    entry.referenced = true;
    return entry.value;
  }

  set(key: K, value: V): void {
    if (this.map.has(key)) {
      const idx = this.map.get(key)!;
      this.slots[idx]!.value = value;
      this.slots[idx]!.referenced = true;
      return;
    }
    const idx = this.findSlot();
    this.slots[idx] = { key, value, referenced: false };
    this.map.set(key, idx);
  }

  private findSlot(): number {
    while (true) {
      const entry = this.slots[this.hand];
      if (!entry) {
        const idx = this.hand;
        this.hand = (this.hand + 1) % this.capacity;
        return idx;
      }
      if (entry.referenced) {
        entry.referenced = false;
        this.hand = (this.hand + 1) % this.capacity;
      } else {
        this.map.delete(entry.key);
        const idx = this.hand;
        this.hand = (this.hand + 1) % this.capacity;
        return idx;
      }
    }
  }

  has(key: K): boolean { return this.map.has(key); }
  get size(): number { return this.map.size; }
}
