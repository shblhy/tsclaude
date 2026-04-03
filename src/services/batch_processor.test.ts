import { describe, it } from 'node:test';
import assert from 'node:assert';
import { BatchProcessor } from './batch_processor.js';

describe('BatchProcessor', () => {
  it('should batch items by size', async () => {
    const batches: number[][] = [];
    const processor = new BatchProcessor<number>({
      maxSize: 3,
      process: async (items) => {
        batches.push([...items]);
      },
    });

    processor.add(1);
    processor.add(2);
    processor.add(3);

    await new Promise(r => setTimeout(r, 10));
    assert.deepStrictEqual(batches, [[1, 2, 3]]);
  });

  it('should batch items by time', async () => {
    const batches: number[][] = [];
    const processor = new BatchProcessor<number>({
      maxSize: 10,
      maxWait: 50,
      process: async (items) => {
        batches.push([...items]);
      },
    });

    processor.add(1);
    processor.add(2);

    await new Promise(r => setTimeout(r, 60));
    assert.deepStrictEqual(batches, [[1, 2]]);
  });

  it('should process multiple batches', async () => {
    const batches: number[][] = [];
    const processor = new BatchProcessor<number>({
      maxSize: 2,
      process: async (items) => {
        batches.push([...items]);
      },
    });

    processor.add(1);
    processor.add(2);
    processor.add(3);
    processor.add(4);

    await new Promise(r => setTimeout(r, 10));
    assert.strictEqual(batches.length, 2);
    assert.deepStrictEqual(batches[0], [1, 2]);
    assert.deepStrictEqual(batches[1], [3, 4]);
  });

  it('should flush remaining items', async () => {
    const batches: number[][] = [];
    const processor = new BatchProcessor<number>({
      maxSize: 10,
      process: async (items) => {
        batches.push([...items]);
      },
    });

    processor.add(1);
    processor.add(2);
    await processor.flush();

    assert.deepStrictEqual(batches, [[1, 2]]);
  });

  it('should handle processing errors', async () => {
    let errorCount = 0;
    const processor = new BatchProcessor<number>({
      maxSize: 2,
      process: async () => {
        throw new Error('Process failed');
      },
      onError: () => {
        errorCount++;
      },
    });

    processor.add(1);
    processor.add(2);

    await new Promise(r => setTimeout(r, 10));
    assert.strictEqual(errorCount, 1);
  });
});
