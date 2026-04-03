export class ObjectPool<T> {
  private pool: T[] = [];
  private inUse: Set<T> = new Set();

  constructor(
    private factory: () => T,
    private maxSize: number,
    private reset?: (obj: T) => void
  ) {
    for (let i = 0; i < maxSize; i++) {
      this.pool.push(factory());
    }
  }

  acquire(): T | undefined {
    if (this.pool.length === 0) return undefined;
    const obj = this.pool.pop()!;
    this.inUse.add(obj);
    return obj;
  }

  release(obj: T): void {
    if (!this.inUse.has(obj)) return;
    this.inUse.delete(obj);
    if (this.reset) this.reset(obj);
    this.pool.push(obj);
  }

  available(): number {
    return this.pool.length;
  }

  size(): number {
    return this.maxSize;
  }
}
