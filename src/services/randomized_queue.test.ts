import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { RandomizedQueue } from './randomized_queue.js';

describe('RandomizedQueue', () => {
  it('should enqueue and dequeue items', () => {
    const rq = new RandomizedQueue<number>(42);
    rq.enqueue(1);
    rq.enqueue(2);
    rq.enqueue(3);
    assert.equal(rq.size(), 3);
    const item = rq.dequeue();
    assert.ok([1, 2, 3].includes(item!));
    assert.equal(rq.size(), 2);
  });

  it('should sample random item without removal', () => {
    const rq = new RandomizedQueue<string>(7);
    rq.enqueue('a');
    rq.enqueue('b');
    rq.enqueue('c');
    const s = rq.sample();
    assert.ok(['a', 'b', 'c'].includes(s!));
    assert.equal(rq.size(), 3); // size unchanged
  });

  it('should return undefined on empty queue', () => {
    const rq = new RandomizedQueue<number>(1);
    assert.equal(rq.dequeue(), undefined);
    assert.equal(rq.sample(), undefined);
  });

  it('should be iterable in random order', () => {
    const rq = new RandomizedQueue<number>(99);
    for (let i = 1; i <= 5; i++) rq.enqueue(i);
    const items = [...rq];
    assert.equal(items.length, 5);
    items.sort((a, b) => a - b);
    assert.deepEqual(items, [1, 2, 3, 4, 5]);
  });

  it('should handle enqueue after dequeue', () => {
    const rq = new RandomizedQueue<number>(3);
    rq.enqueue(1);
    rq.enqueue(2);
    rq.dequeue();
    rq.enqueue(3);
    assert.equal(rq.size(), 2);
  });

  it('should empty correctly', () => {
    const rq = new RandomizedQueue<number>(5);
    rq.enqueue(10);
    rq.enqueue(20);
    rq.dequeue();
    rq.dequeue();
    assert.equal(rq.size(), 0);
    assert.equal(rq.isEmpty(), true);
  });
});
