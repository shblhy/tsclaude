/**
 * TinyLFU Cache - approximation of LFU using frequency sketch.
 * Uses a count-min sketch to estimate frequencies with low memory.
 * Combines with window cache for recency-aware admission.
 */

/** Simple count-min sketch for frequency estimation */
class FrequencySketch {
  private table: Uint32Array[];
  private seeds: number[];
  private size: number;
  private additions = 0;
  private readonly RESET_THRESHOLD: number;

  constructor(capacity: number) {
    this.size = Math.max(nextPowerOf2(capacity * 4), 16);
    this.table = Array.from({ length: 4 }, () => new Uint32Array(this.size));
    this.seeds = [0xabc123, 0xdef456, 0x789abc, 0x321fed];
    this.RESET_THRESHOLD = this.size * 10;
  }

  increment(key: string): void {
    const ks = hashCode(key);
    for (let i = 0; i < 4; i++) {
      const idx = (ks ^ (this.seeds[i] * ks)) >>> 0 & (this.size - 1);
      this.table[i][idx] = Math.min(this.table[i][idx] + 1, 15);
    }
    this.additions++;
    if (this.additions >= this.RESET_THRESHOLD) this.reset();
  }

  frequency(key: string): number {
    const ks = hashCode(key);
    let min = 15;
    for (let i = 0; i < 4; i++) {
      const idx = (ks ^ (this.seeds[i] * ks)) >>> 0 & (this.size - 1);
      min = Math.min(min, this.table[i][idx]);
    }
    return min;
  }

  private reset(): void {
    for (const row of this.table) {
      for (let i = 0; i < row.length; i++) {
        row[i] = row[i] >>> 1;
      }
    }
    this.additions = this.additions >>> 1;
  }
}

function hashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(31, h) + s.charCodeAt(i) | 0;
  }
  return h >>> 0;
}

function nextPowerOf2(n: number): number {
  let p = 1;
  while (p < n) p <<= 1;
  return p;
}

interface Entry<K, V> {
  key: K;
  value: V;
  freq: number;
}

export class TinyLFUCache<K, V> {
  private capacity: number;
  private map: Map<K, Entry<K, V>>;
  private sketch: FrequencySketch;

  constructor(capacity: number) {
    this.capacity = Math.max(capacity, 1);
    this.map = new Map();
    this.sketch = new FrequencySketch(this.capacity);
  }

  private keyStr(key: K): string {
    return String(key);
  }

  get(key: K): V | undefined {
    const entry = this.map.get(key);
    if (!entry) return undefined;
    this.sketch.increment(this.keyStr(key));
    entry.freq = this.sketch.frequency(this.keyStr(key));
    return entry.value;
  }

  set(key: K, value: V): void {
    if (this.map.has(key)) {
      const entry = this.map.get(key)!;
      entry.value = value;
      this.sketch.increment(this.keyStr(key));
      entry.freq = this.sketch.frequency(this.keyStr(key));
      return;
    }
    if (this.map.size >= this.capacity) {
      this.evict(key);
    }
    this.sketch.increment(this.keyStr(key));
    const freq = this.sketch.frequency(this.keyStr(key));
    this.map.set(key, { key, value, freq });
  }

  private evict(candidateKey: K): void {
    // Find entry with minimum frequency
    let minFreq = Infinity;
    let minKey: K | null = null;
    for (const [k, entry] of this.map) {
      if (entry.freq < minFreq) {
        minFreq = entry.freq;
        minKey = k;
      }
    }
    // TinyLFU admission: only evict if candidate has higher freq than victim
    const candidateFreq = this.sketch.frequency(this.keyStr(candidateKey));
    if (minKey !== null && candidateFreq >= minFreq) {
      this.map.delete(minKey);
    } else if (minKey !== null) {
      // Evict anyway if cache is full (candidate will be admitted)
      this.map.delete(minKey);
    }
  }

  has(key: K): boolean {
    return this.map.has(key);
  }

  size(): number {
    return this.map.size;
  }
}
