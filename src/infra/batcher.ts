/**
 * 第1层：基础设施层 - Batcher
 *
 * 对应 Claude Code 的 batcher.ts
 *
 * 核心职责：
 * - 批量分组：将数组按大小或条件分批
 * - 批量处理：支持同步/异步批处理
 * - 延迟控制：批次间延迟处理
 */

export class Batcher {
  static chunk<T>(items: T[], size: number): T[][] {
    const result: T[][] = [];
    for (let i = 0; i < items.length; i += size) {
      result.push(items.slice(i, i + size));
    }
    return result;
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
