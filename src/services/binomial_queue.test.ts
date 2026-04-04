import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BinomialQueue } from './binomial_queue.js';

describe('BinomialQueue', () => {
  it('creates empty queue', () => {
    const q = new BinomialQueue<number>((a, b) => a - b);
    assert.equal(q.size(), 0);
    assert.equal(q.isEmpty(), true);
  });

  it('insert and findMin', () => {
    const q = new BinomialQueue<number>((a, b) => a - b);
    q.insert(5);
    q.insert(3);
    q.insert(7);
    assert.equal(q.findMin(), 3);
  });

  it('deleteMin returns minimum', () => {
    const q = new BinomialQueue<number>((a, b) => a - b);
    q.insert(5);
    q.insert(3);
    q.insert(7);
    assert.equal(q.deleteMin(), 3);
    assert.equal(q.findMin(), 5);
    assert.equal(q.size(), 2);
  });

  it('merge two queues', () => {
    const q1 = new BinomialQueue<number>((a, b) => a - b);
    q1.insert(1);
    q1.insert(3);
    const q2 = new BinomialQueue<number>((a, b) => a - b);
    q2.insert(2);
    q2.insert(4);
    q1.merge(q2);
    assert.equal(q1.size(), 4);
    assert.equal(q1.findMin(), 1);
  });

  it('deleteMin sorted order', () => {
    const q = new BinomialQueue<number>((a, b) => a - b);
    [5, 2, 8, 1, 9, 3].forEach(x => q.insert(x));
    const result: number[] = [];
    while (!q.isEmpty()) result.push(q.deleteMin()!);
    assert.deepEqual(result, [1, 2, 3, 5, 8, 9]);
  });

  it('size tracks insertions', () => {
    const q = new BinomialQueue<number>((a, b) => a - b);
    for (let i = 0; i < 10; i++) q.insert(i);
    assert.equal(q.size(), 10);
  });

  it('throws findMin on empty', () => {
    const q = new BinomialQueue<number>((a, b) => a - b);
    assert.throws(() => q.findMin());
  });
});
