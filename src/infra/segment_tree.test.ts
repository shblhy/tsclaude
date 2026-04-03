import { describe, it } from 'node:test';
import assert from 'node:assert';
import { SegmentTree } from './segment_tree';

describe('SegmentTree', () => {
  it('should build tree and query sum', () => {
    const arr = [1, 3, 5, 7, 9, 11];
    const tree = new SegmentTree(arr, (a, b) => a + b, 0);

    assert.strictEqual(tree.query(0, 2), 9);
    assert.strictEqual(tree.query(1, 4), 24);
    assert.strictEqual(tree.query(0, 5), 36);
  });

  it('should update values', () => {
    const arr = [1, 3, 5, 7, 9, 11];
    const tree = new SegmentTree(arr, (a, b) => a + b, 0);

    tree.update(1, 10);
    assert.strictEqual(tree.query(0, 2), 16);
    assert.strictEqual(tree.query(1, 4), 31);
  });

  it('should handle min queries', () => {
    const arr = [5, 3, 8, 1, 9, 2];
    const tree = new SegmentTree(arr, Math.min, Infinity);

    assert.strictEqual(tree.query(0, 2), 3);
    assert.strictEqual(tree.query(1, 4), 1);
    assert.strictEqual(tree.query(0, 5), 1);
  });

  it('should handle max queries', () => {
    const arr = [5, 3, 8, 1, 9, 2];
    const tree = new SegmentTree(arr, Math.max, -Infinity);

    assert.strictEqual(tree.query(0, 2), 8);
    assert.strictEqual(tree.query(1, 4), 9);
    assert.strictEqual(tree.query(0, 5), 9);
  });

  it('should handle single element queries', () => {
    const arr = [1, 3, 5, 7, 9];
    const tree = new SegmentTree(arr, (a, b) => a + b, 0);

    assert.strictEqual(tree.query(2, 2), 5);
    assert.strictEqual(tree.query(4, 4), 9);
  });
});
