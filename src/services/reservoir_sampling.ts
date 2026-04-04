/**
 * Reservoir Sampling (Algorithm R) for uniform random sampling from a data stream
 * without knowing the total size in advance. O(n) time, O(k) space.
 */
export class ReservoirSampling<T> {
  private reservoir: T[] = [];
  private _count = 0;

  constructor(private readonly k: number) {}

  /** Add an item to the stream */
  add(item: T): void {
    this._count++;
    if (this.reservoir.length < this.k) {
      this.reservoir.push(item);
    } else {
      const j = Math.floor(Math.random() * this._count);
      if (j < this.k) {
        this.reservoir[j] = item;
      }
    }
  }

  /** Get current reservoir sample (copy) */
  getSample(): T[] {
    return [...this.reservoir];
  }

  /** Total items seen so far */
  get count(): number {
    return this._count;
  }

  /** Sample k items from an array */
  static fromArray<T>(arr: T[], k: number): T[] {
    const rs = new ReservoirSampling<T>(k);
    for (const item of arr) rs.add(item);
    return rs.getSample();
  }
}
