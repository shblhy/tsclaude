import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PersistentQueue } from './persistent_queue.js';

describe('PersistentQueue', () => {
  it('enqueue creates new version', () => {
    const q0 = new PersistentQueue<number>();
    const q1 = q0.enqueue(1);
    const q2 = q1.enqueue(2);
    assert.equal(q0.size(), 0);
    assert.equal(q1.size(), 1);
    assert.equal(q2.size(), 2);
  });

  it('dequeue returns front and new version', () => {
    const q0 = new PersistentQueue<number>();
    const q1 = q0.enqueue(10).enqueue(20).enqueue(30);
    const [val, q2] = q1.dequeue();
    assert.equal(val, 10);
    assert.equal(q2.size(), 2);
    const [val2] = q2.dequeue();
    assert.equal(val2, 20);
  });

  it('preserves old versions after dequeue', () => {
    const q0 = new PersistentQueue<string>();
    const q1 = q0.enqueue('a').enqueue('b');
    const [, q2] = q1.dequeue();
    // q1 still has 'a' as front
    const [front] = q1.dequeue();
    assert.equal(front, 'a');
    // q2 has 'b' as front
    const [front2] = q2.dequeue();
    assert.equal(front2, 'b');
  });

  it('peek returns front without removing', () => {
    const q = new PersistentQueue<number>().enqueue(42);
    assert.equal(q.peek(), 42);
    assert.equal(q.size(), 1); // unchanged
  });

  it('throws on dequeue from empty queue', () => {
    const q = new PersistentQueue<number>();
    assert.throws(() => q.dequeue(), /empty/i);
  });
});
