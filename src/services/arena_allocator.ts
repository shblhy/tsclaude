/**
 * ArenaAllocator: region-based memory management pattern.
 * Allocates objects in a contiguous array and resets all at once (O(1) bulk free).
 * Ideal for temporary objects in tight loops (parsers, game frames, etc.)
 */
export class ArenaAllocator<T = unknown> {
  private pool: T[] = [];
  private _bytesUsed = 0;

  alloc(obj: T): T {
    this.pool.push(obj);
    this._bytesUsed += ArenaAllocator.estimateSize(obj);
    return obj;
  }

  allocMany(items: T[]): T[] {
    return items.map(item => this.alloc(item));
  }

  reset(): void {
    this.pool = [];
    this._bytesUsed = 0;
  }

  count(): number {
    return this.pool.length;
  }

  bytesUsed(): number {
    return this._bytesUsed;
  }

  [Symbol.iterator](): Iterator<T> {
    let index = 0;
    const pool = this.pool;
    return {
      next(): IteratorResult<T> {
        if (index < pool.length) {
          return { value: pool[index++], done: false };
        }
        return { value: undefined as any, done: true };
      },
    };
  }

  private static estimateSize(obj: unknown): number {
    if (obj === null || obj === undefined) return 8;
    if (typeof obj === 'number' || typeof obj === 'boolean') return 8;
    if (typeof obj === 'string') return obj.length * 2 + 24;
    if (typeof obj === 'object') {
      // rough estimate: 40 bytes base + 8 bytes per property
      return 40 + Object.keys(obj as object).length * 8;
    }
    return 16;
  }
}
