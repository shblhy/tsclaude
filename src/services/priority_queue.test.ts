import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PriorityQueue } from './priority_queue.ts';

describe('PriorityQueue', () => {
  it('should dequeue items in ascending priority order (min-heap)', () => {
    const pq = new PriorityQueue<string>((a, b) => a.priority - b.priority);
    pq.enqueue({ value: 'low', priority: 10 });
    pq.enqueue({ value: 'high', priority: 1 });
    pq.enqueue({ value: 'mid', priority: 5 });
    assert.equal(pq.dequeue()?.value, 'high');
    assert.equal(pq.dequeue()?.value, 'mid');
    assert.equal(pq.dequeue()?.value, 'low');
  });

  it('should peek without removing', () => {
    const pq = new PriorityQueue<string>((a, b) => a.priority - b.priority);
    pq.enqueue({ value: 'a', priority: 2 });
    pq.enqueue({ value: 'b', priority: 1 });
    assert.equal(pq.peek()?.value, 'b');
    assert.equal(pq.size(), 2);
  });

  it('should return undefined when empty', () => {
    const pq = new PriorityQueue<string>((a, b) => a.priority - b.priority);
    assert.equal(pq.dequeue(), undefined);
    assert.equal(pq.peek(), undefined);
  });

  it('should report size and isEmpty correctly', () => {
    const pq = new PriorityQueue<number>((a, b) => a.priority - b.priority);
    assert.equal(pq.isEmpty(), true);
    pq.enqueue({ value: 1, priority: 1 });
    assert.equal(pq.size(), 1);
    assert.equal(pq.isEmpty(), false);
  });

  it('should handle single element', () => {
    const pq = new PriorityQueue<string>((a, b) => a.priority - b.priority);
    pq.enqueue({ value: 'only', priority: 42 });
    assert.equal(pq.dequeue()?.value, 'only');
    assert.equal(pq.isEmpty(), true);
  });
});
