import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BatchProcessor } from './batch_processor.ts';

describe('BatchProcessor', () => {
  it('processes items in batches of specified size', async () => {
    const batches: number[][] = [];
    const processor = new BatchProcessor<number>(async (items) => {
      batches.push([...items]);
    }, { batchSize: 3 });

    await processor.process([1, 2, 3, 4, 5, 6, 7]);
    assert.equal(batches.length, 3);
    assert.deepEqual(batches[0], [1, 2, 3]);
    assert.deepEqual(batches[1], [4, 5, 6]);
    assert.deepEqual(batches[2], [7]);
  });

  it('handles empty input', async () => {
    let called = false;
    const processor = new BatchProcessor<number>(async () => { called = true; }, { batchSize: 5 });
    await processor.process([]);
    assert.equal(called, false);
  });

  it('collects results from each batch', async () => {
    const processor = new BatchProcessor<number, number>(async (items) => {
      return items.map(n => n * 2);
    }, { batchSize: 2 });

    const results = await processor.processWithResults([1, 2, 3]);
    assert.deepEqual(results, [2, 4, 6]);
  });

  it('reports progress through callback', async () => {
    const progress: number[] = [];
    const processor = new BatchProcessor<number>(async () => {}, {
      batchSize: 2,
      onProgress: (completed, total) => progress.push(completed),
    });

    await processor.process([1, 2, 3, 4]);
    assert.deepEqual(progress, [2, 4]);
  });
});
