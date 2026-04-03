/**
 * Tests for CircularBuffer
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CircularBuffer } from './circular_buffer.js';

describe('CircularBuffer', () => {
  describe('push/toArray', () => {
    it('stores items in order', () => {
      const b = new CircularBuffer<number>(5);
      b.push(1);
      b.push(2);
      b.push(3);
      assert.deepEqual(b.toArray(), [1, 2, 3]);
    });
    it('overwrites oldest when full', () => {
      const b = new CircularBuffer<number>(3);
      b.push(1);
      b.push(2);
      b.push(3);
      b.push(4);
      assert.deepEqual(b.toArray(), [2, 3, 4]);
    });
    it('maintains capacity after overwrite', () => {
      const b = new CircularBuffer<number>(3);
      b.push(1); b.push(2); b.push(3); b.push(4); b.push(5);
      assert.deepEqual(b.toArray(), [3, 4, 5]);
    });
  });

  describe('size/capacity', () => {
    it('starts empty', () => {
      const b = new CircularBuffer(4);
      assert.equal(b.size(), 0);
    });
    it('reports correct capacity', () => {
      const b = new CircularBuffer(4);
      assert.equal(b.capacity(), 4);
    });
    it('size increases with push', () => {
      const b = new CircularBuffer(4);
      b.push('a');
      b.push('b');
      assert.equal(b.size(), 2);
    });
    it('size capped at capacity', () => {
      const b = new CircularBuffer<number>(3);
      b.push(1); b.push(2); b.push(3); b.push(4);
      assert.equal(b.size(), 3);
    });
  });

  describe('isFull/isEmpty', () => {
    it('isEmpty true when empty', () => {
      const b = new CircularBuffer(3);
      assert.equal(b.isEmpty(), true);
    });
    it('isEmpty false after push', () => {
      const b = new CircularBuffer(3);
      b.push('x');
      assert.equal(b.isEmpty(), false);
    });
    it('isFull false when not full', () => {
      const b = new CircularBuffer(3);
      b.push('a');
      assert.equal(b.isFull(), false);
    });
    it('isFull true when at capacity', () => {
      const b = new CircularBuffer<number>(2);
      b.push(1); b.push(2);
      assert.equal(b.isFull(), true);
    });
  });

  describe('clear', () => {
    it('removes all items', () => {
      const b = new CircularBuffer<number>(3);
      b.push(1); b.push(2);
      b.clear();
      assert.equal(b.size(), 0);
    });
    it('isEmpty true after clear', () => {
      const b = new CircularBuffer<number>(3);
      b.push(1);
      b.clear();
      assert.equal(b.isEmpty(), true);
    });
  });
});
