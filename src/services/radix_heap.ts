/**
 * Radix Heap - a monotone priority queue with O(log C) amortized insert
 * and O(log C) amortized delete-min, where C is the range of keys.
 * Requires the monotone constraint: each new key >= last extracted key.
 * Used in Dijkstra's algorithm with integer weights for O((V+E) log C) time.
 *
 * Structure: array of buckets B[0..K] where K = ceil(log2(C)) + 1.
 * B[0] holds keys equal to lastMin.
 * B[i] for i >= 1 holds keys in range [lastMin + 2^(i-1), lastMin + 2^i - 1].
 */

const K = 32; // number of buckets = bits in integer range

export class RadixHeap {
  private buckets: number[][];
  private lastMin: number;
  private _size: number;

  constructor() {
    this.buckets = Array.from({ length: K + 1 }, () => []);
    this.lastMin = 0;
    this._size = 0;
  }

  get size(): number {
    return this._size;
  }

  isEmpty(): boolean {
    return this._size === 0;
  }

  /** Bucket index for key k given lastMin. */
  private bucketIndex(k: number): number {
    if (k === this.lastMin) return 0;
    // msb of (k XOR lastMin)
    const diff = k ^ this.lastMin;
    return 32 - Math.clz32(diff); // position of highest set bit
  }

  /** Insert key k. Must satisfy k >= lastMin. */
  push(k: number): void {
    const i = this.bucketIndex(k);
    this.buckets[i].push(k);
    this._size++;
  }

  /** Extract and return the minimum key. Returns null if empty. */
  extractMin(): number | null {
    if (this._size === 0) return null;

    // Find first non-empty bucket
    let i = 0;
    while (i <= K && this.buckets[i].length === 0) i++;

    if (i === 0) {
      // B[0] all have key == lastMin, just pick one
      this._size--;
      return this.buckets[0].pop()!;
    }

    // Find min in bucket i
    let minVal = this.buckets[i][0];
    let minIdx = 0;
    for (let j = 1; j < this.buckets[i].length; j++) {
      if (this.buckets[i][j] < minVal) {
        minVal = this.buckets[i][j];
        minIdx = j;
      }
    }

    // Update lastMin
    this.lastMin = minVal;

    // Remove minVal from bucket i
    this.buckets[i].splice(minIdx, 1);

    // Redistribute remaining elements of bucket i to correct buckets
    const toRedistribute = this.buckets[i];
    this.buckets[i] = [];
    for (const k of toRedistribute) {
      const newIdx = this.bucketIndex(k);
      this.buckets[newIdx].push(k);
    }

    this._size--;
    return minVal;
  }

  /** Peek at minimum without removing. Returns null if empty. */
  peekMin(): number | null {
    if (this._size === 0) return null;

    // Find first non-empty bucket
    let i = 0;
    while (i <= K && this.buckets[i].length === 0) i++;
    if (i === 0) return this.lastMin;

    // Find min in bucket i
    let minVal = this.buckets[i][0];
    for (let j = 1; j < this.buckets[i].length; j++) {
      if (this.buckets[i][j] < minVal) minVal = this.buckets[i][j];
    }
    return minVal;
  }
}
