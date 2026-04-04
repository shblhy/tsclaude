import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BucketQueue } from './bucket_queue.js';

describe('BucketQueue', () => {
  it('should insert and extract minimum priority', () => {
    const bq = new BucketQueue(10);
    bq.insert('a', 3);
    bq.insert('b', 1);
    bq.insert('c', 5);
    assert.equal(bq.extractMin(), 'b');
    assert.equal(bq.extractMin(), 'a');
    assert.equal(bq.extractMin(), 'c');
  });

  it('should handle same-priority items in FIFO order', () => {
    const bq = new BucketQueue(5);
    bq.insert('first', 2);
    bq.insert('second', 2);
    bq.insert('third', 2);
    assert.equal(bq.extractMin(), 'first');
    assert.equal(bq.extractMin(), 'second');
    assert.equal(bq.extractMin(), 'third');
  });

  it('should return undefined when empty', () => {
    const bq = new BucketQueue(5);
    assert.equal(bq.extractMin(), undefined);
  });

  it('should track size correctly', () => {
    const bq = new BucketQueue(10);
    assert.equal(bq.size(), 0);
    bq.insert('x', 5);
    bq.insert('y', 3);
    assert.equal(bq.size(), 2);
    bq.extractMin();
    assert.equal(bq.size(), 1);
  });

  it('should peekMin without removing', () => {
    const bq = new BucketQueue(10);
    bq.insert('a', 4);
    bq.insert('b', 2);
    assert.equal(bq.peekMin(), 'b');
    assert.equal(bq.size(), 2);
  });

  it('should handle priority 0', () => {
    const bq = new BucketQueue(5);
    bq.insert('zero', 0);
    bq.insert('one', 1);
    assert.equal(bq.extractMin(), 'zero');
  });
});
