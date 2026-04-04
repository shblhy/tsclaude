import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PriorityQueue } from './priority_queue.ts';

describe('PriorityQueue', () => {
  it('dequeues items in priority order (min-heap)', () => {
    const pq = new PriorityQueue<string>((a, b) => a.priority - b.priority);
    pq.enqueue({ priority: 3, value: 'low' });
    pq.enqueue({ priority: 1, value: 'high' });
    pq.enqueue({ priority: 2, value: 'medium' });
    assert.equal(pq.dequeue()?.value, 'high');
    assert.equal(pq.dequeue()?.value, 'medium');
    assert.equal(pq.dequeue()?.value, 'low');
  });

  it('peek returns highest priority item without removing it', () => {
    const pq = new PriorityQueue<string>((a, b) => a.priority - b.priority);
    pq.enqueue({ priority: 5, value: 'a' });
    pq.enqueue({ priority: 1, value: 'b' });
    assert.equal(pq.peek()?.value, 'b');
    assert.equal(pq.size(), 2);
  });

  it('returns undefined when dequeuing empty queue', () => {
    const pq = new PriorityQueue<number>((a, b) => a.priority - b.priority);
    assert.equal(pq.dequeue(), undefined);
  });

  it('isEmpty works correctly', () => {
    const pq = new PriorityQueue<number>((a, b) => a.priority - b.priority);
    assert.equal(pq.isEmpty(), true);
    pq.enqueue({ priority: 1, value: 42 });
    assert.equal(pq.isEmpty(), false);
  });

  it('handles single element', () => {
    const pq = new PriorityQueue<string>((a, b) => a.priority - b.priority);
    pq.enqueue({ priority: 10, value: 'only' });
    assert.equal(pq.size(), 1);
    assert.equal(pq.dequeue()?.value, 'only');
    assert.equal(pq.isEmpty(), true);
  });
});
