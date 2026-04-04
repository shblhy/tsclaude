import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ChunkProcessor } from './chunk_processor.ts';

describe('ChunkProcessor', () => {
  it('should process items in chunks of specified size', () => {
    const processor = new ChunkProcessor<number>(3);
    const batches: number[][] = [];
    processor.onFlush((chunk) => batches.push(chunk));
    processor.add(1);
    processor.add(2);
    processor.add(3);
    assert.deepEqual(batches, [[1, 2, 3]]);
  });

  it('should not flush until chunk size is reached', () => {
    const processor = new ChunkProcessor<string>(4);
    const batches: string[][] = [];
    processor.onFlush((chunk) => batches.push(chunk));
    processor.add('a');
    processor.add('b');
    assert.deepEqual(batches, []);
  });

  it('should flush remaining items manually', () => {
    const processor = new ChunkProcessor<number>(5);
    const batches: number[][] = [];
    processor.onFlush((chunk) => batches.push(chunk));
    processor.add(1);
    processor.add(2);
    processor.flush();
    assert.deepEqual(batches, [[1, 2]]);
  });

  it('should handle multiple full chunks', () => {
    const processor = new ChunkProcessor<number>(2);
    const batches: number[][] = [];
    processor.onFlush((chunk) => batches.push(chunk));
    for (let i = 1; i <= 6; i++) processor.add(i);
    assert.deepEqual(batches, [[1, 2], [3, 4], [5, 6]]);
  });

  it('should report pending count', () => {
    const processor = new ChunkProcessor<number>(10);
    processor.onFlush(() => {});
    processor.add(1);
    processor.add(2);
    assert.equal(processor.pendingCount(), 2);
  });

  it('should not call flush callback when empty flush', () => {
    const processor = new ChunkProcessor<number>(5);
    let called = false;
    processor.onFlush(() => { called = true; });
    processor.flush();
    assert.equal(called, false);
  });
});
