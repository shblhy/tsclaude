/**
 * Tests for PriorityQueue
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PriorityQueue } from './priority_queue.js';

describe('PriorityQueue', () => {
  describe('enqueue/dequeue', () => {
    it('dequeues highest priority item first', () => {
      const q = new PriorityQueue<string>();
      q.enqueue('low', 1);
      q.enqueue('high', 10);
      q.enqueue('medium', 5);
      assert.equal(q.dequeue(), 'high');
    });
    it('returns undefined when empty', () => {
      const q = new PriorityQueue<string>();
      assert.equal(q.dequeue(), undefined);
    });
    it('dequeues in priority order', () => {
      const q = new PriorityQueue<number>();
      q.enqueue(3, 3);
      q.enqueue(1, 1);
      q.enqueue(2, 2);
      assert.equal(q.dequeue(), 3);
      assert.equal(q.dequeue(), 2);
      assert.equal(q.dequeue(), 1);
    });
  });

  describe('peek', () => {
    it('returns highest priority without removing', () => {
      const q = new PriorityQueue<string>();
      q.enqueue('a', 5);
      q.enqueue('b', 10);
      assert.equal(q.peek(), 'b');
      assert.equal(q.size(), 2);
    });
    it('returns undefined when empty', () => {
      const q = new PriorityQueue<string>();
      assert.equal(q.peek(), undefined);
    });
  });

  describe('size/isEmpty', () => {
    it('starts at zero', () => {
      const q = new PriorityQueue();
      assert.equal(q.size(), 0);
    });
    it('isEmpty true when empty', () => {
      const q = new PriorityQueue();
      assert.equal(q.isEmpty(), true);
    });
    it('isEmpty false after enqueue', () => {
      const q = new PriorityQueue();
      q.enqueue('x', 1);
      assert.equal(q.isEmpty(), false);
    });
    it('increases with enqueue', () => {
      const q = new PriorityQueue();
      q.enqueue('a', 1);
      q.enqueue('b', 2);
      assert.equal(q.size(), 2);
    });
    it('decreases with dequeue', () => {
      const q = new PriorityQueue();
      q.enqueue('a', 1);
      q.dequeue();
      assert.equal(q.size(), 0);
    });
  });

  describe('clear', () => {
    it('removes all items', () => {
      const q = new PriorityQueue();
      q.enqueue('a', 1);
      q.enqueue('b', 2);
      q.clear();
      assert.equal(q.size(), 0);
    });
    it('isEmpty true after clear', () => {
      const q = new PriorityQueue();
      q.enqueue('x', 1);
      q.clear();
      assert.equal(q.isEmpty(), true);
    });
  });
});
