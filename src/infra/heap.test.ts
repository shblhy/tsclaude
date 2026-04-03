import { describe, it } from 'node:test';
import assert from 'node:assert';
import { MinHeap, MaxHeap } from './heap';

describe('MinHeap', () => {
  it('should insert and extract min', () => {
    const heap = new MinHeap<number>();
    heap.insert(5);
    heap.insert(3);
    heap.insert(7);
    heap.insert(1);

    assert.strictEqual(heap.extractMin(), 1);
    assert.strictEqual(heap.extractMin(), 3);
    assert.strictEqual(heap.extractMin(), 5);
    assert.strictEqual(heap.extractMin(), 7);
  });

  it('should peek min without removing', () => {
    const heap = new MinHeap<number>();
    heap.insert(5);
    heap.insert(3);

    assert.strictEqual(heap.peek(), 3);
    assert.strictEqual(heap.size(), 2);
  });

  it('should handle empty heap', () => {
    const heap = new MinHeap<number>();
    assert.strictEqual(heap.isEmpty(), true);
    assert.strictEqual(heap.extractMin(), undefined);
    assert.strictEqual(heap.peek(), undefined);
  });

  it('should work with custom comparator', () => {
    const heap = new MinHeap<string>((a, b) => a.length - b.length);
    heap.insert('hello');
    heap.insert('hi');
    heap.insert('world');

    assert.strictEqual(heap.extractMin(), 'hi');
    const next = heap.extractMin();
    assert.strictEqual(next === 'hello' || next === 'world', true);
  });
});

describe('MaxHeap', () => {
  it('should insert and extract max', () => {
    const heap = new MaxHeap<number>();
    heap.insert(5);
    heap.insert(3);
    heap.insert(7);
    heap.insert(1);

    assert.strictEqual(heap.extractMax(), 7);
    assert.strictEqual(heap.extractMax(), 5);
    assert.strictEqual(heap.extractMax(), 3);
    assert.strictEqual(heap.extractMax(), 1);
  });

  it('should peek max without removing', () => {
    const heap = new MaxHeap<number>();
    heap.insert(5);
    heap.insert(3);

    assert.strictEqual(heap.peek(), 5);
    assert.strictEqual(heap.size(), 2);
  });
});
