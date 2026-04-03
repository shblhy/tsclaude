export class Batcher {
  static chunk<T>(items: T[], size: number): T[][] {
    const result: T[][] = [];
    for (let i = 0; i < items.length; i += size) {
      result.push(items.slice(i, i + size));
    }
    return result;
  }

  static bySize<T>(items: T[], batchSize: number): T[][] {
    return this.chunk(items, batchSize);
  }

  static byCondition<T>(items: T[], condition: (item: T) => boolean): T[][] {
    const truthy: T[] = [];
    const falsy: T[] = [];
    for (const item of items) {
      (condition(item) ? truthy : falsy).push(item);
    }
    return [truthy, falsy].filter(batch => batch.length > 0);
  }

  static async process<T>(
    items: T[],
    batchSize: number,
    processor: (batch: T[]) => Promise<void>
  ): Promise<void> {
    const batches = this.chunk(items, batchSize);
    for (const batch of batches) {
      await processor(batch);
    }
  }

  static async processWithDelay<T>(
    items: T[],
    batchSize: number,
    delayMs: number,
    processor: (batch: T[]) => Promise<void>
  ): Promise<void> {
    const batches = this.chunk(items, batchSize);
    for (let i = 0; i < batches.length; i++) {
      await processor(batches[i]);
      if (i < batches.length - 1) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }
  }

  static flatten<T>(batches: T[][]): T[] {
    return batches.flat();
  }
}
