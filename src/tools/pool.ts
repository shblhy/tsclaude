export class Pool<T> {
  private resources: T[] = [];
  private availableResources: T[] = [];
  private waiting: ((resource: T) => void)[] = [];

  constructor(private factory: () => T, private maxSize: number) {
    for (let i = 0; i < maxSize; i++) {
      const resource = factory();
      this.resources.push(resource);
      this.availableResources.push(resource);
    }
  }

  acquire(): Promise<T> {
    if (this.availableResources.length > 0) {
      return Promise.resolve(this.availableResources.shift()!);
    }
    return new Promise<T>(resolve => {
      this.waiting.push(resolve);
    });
  }

  release(resource: T): void {
    if (this.waiting.length > 0) {
      const resolve = this.waiting.shift()!;
      resolve(resource);
    } else {
      this.availableResources.push(resource);
    }
  }

  size(): number {
    return this.maxSize;
  }

  available(): number {
    return this.availableResources.length;
  }

  drain(): void {
    this.availableResources = [];
  }
}
