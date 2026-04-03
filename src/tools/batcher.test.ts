import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Batcher } from './batcher.js';

describe('Batcher', () => {
  it('should batch array into chunks', () => {
    const result = Batcher.chunk([1, 2, 3, 4, 5], 2);
    assert.deepStrictEqual(result, [[1, 2], [3, 4], [5]]);
  });

  it('should batch by size', () => {
    const items = [1, 2, 3, 4, 5, 6];
    const result = Batcher.bySize(items, 3);
    assert.strictEqual(result.length, 2);
  });

  it('should batch by condition', () => {
    const items = [1, 2, 3, 4, 5, 6];
    const result = Batcher.byCondition(items, (item) => item % 2 === 0);
    assert.strictEqual(result.length, 2);
  });

  it('should process batches', async () => {
    const items = [1, 2, 3, 4, 5];
    const results: number[][] = [];
    await Batcher.process(items, 2, async (batch) => {
      results.push(batch);
    });
    assert.strictEqual(results.length, 3);
  });

  it('should batch with delay', async () => {
    const items = [1, 2, 3];
    const start = Date.now();
    await Batcher.processWithDelay(items, 2, 10, async () => {});
    const elapsed = Date.now() - start;
    assert.ok(elapsed >= 10);
  });

  it('should flatten batches', () => {
    const batches = [[1, 2], [3, 4], [5]];
    const result = Batcher.flatten(batches);
    assert.deepStrictEqual(result, [1, 2, 3, 4, 5]);
  });
});
