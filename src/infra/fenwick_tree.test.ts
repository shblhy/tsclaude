import { describe, it } from 'node:test';
import assert from 'node:assert';
import { FenwickTree } from './fenwick_tree';

describe('FenwickTree', () => {
  it('should compute prefix sum', () => {
    const tree = new FenwickTree([1, 3, 5, 7, 9, 11]);

    assert.strictEqual(tree.query(0), 1);
    assert.strictEqual(tree.query(2), 9);
    assert.strictEqual(tree.query(5), 36);
  });

  it('should compute range sum', () => {
    const tree = new FenwickTree([1, 3, 5, 7, 9, 11]);

    assert.strictEqual(tree.rangeQuery(1, 3), 15);
    assert.strictEqual(tree.rangeQuery(0, 2), 9);
    assert.strictEqual(tree.rangeQuery(2, 5), 32);
  });

  it('should update values', () => {
    const tree = new FenwickTree([1, 3, 5, 7, 9, 11]);

    tree.update(1, 10);
    assert.strictEqual(tree.query(2), 16);
    assert.strictEqual(tree.rangeQuery(1, 3), 22);
  });

  it('should handle single element', () => {
    const tree = new FenwickTree([5]);
    assert.strictEqual(tree.query(0), 5);
    tree.update(0, 10);
    assert.strictEqual(tree.query(0), 10);
  });

  it('should handle zero values', () => {
    const tree = new FenwickTree([0, 0, 0, 0]);
    assert.strictEqual(tree.query(3), 0);
    tree.update(2, 5);
    assert.strictEqual(tree.query(3), 5);
  });
});
