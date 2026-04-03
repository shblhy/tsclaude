import { describe, it } from 'node:test';
import assert from 'node:assert';
import { IntervalTree, Interval } from './interval_tree';

describe('IntervalTree', () => {
  it('should insert and search intervals', () => {
    const tree = new IntervalTree<string>();
    tree.insert(1, 3, 'a');
    tree.insert(2, 5, 'b');
    tree.insert(6, 8, 'c');

    const results = tree.search(2, 4);
    assert.strictEqual(results.length, 2);
    assert.strictEqual(results.some(r => r.data === 'a'), true);
    assert.strictEqual(results.some(r => r.data === 'b'), true);
  });

  it('should find overlapping intervals', () => {
    const tree = new IntervalTree<number>();
    tree.insert(0, 5, 1);
    tree.insert(10, 15, 2);
    tree.insert(20, 25, 3);

    const results = tree.search(12, 22);
    assert.strictEqual(results.length, 2);
    assert.strictEqual(results.some(r => r.data === 2), true);
    assert.strictEqual(results.some(r => r.data === 3), true);
  });

  it('should handle non-overlapping intervals', () => {
    const tree = new IntervalTree<string>();
    tree.insert(1, 3, 'a');
    tree.insert(5, 7, 'b');

    const results = tree.search(8, 10);
    assert.strictEqual(results.length, 0);
  });

  it('should handle point queries', () => {
    const tree = new IntervalTree<string>();
    tree.insert(1, 5, 'a');
    tree.insert(3, 8, 'b');
    tree.insert(6, 10, 'c');

    const results = tree.searchPoint(4);
    assert.strictEqual(results.length, 2);
    assert.strictEqual(results.some(r => r.data === 'a'), true);
    assert.strictEqual(results.some(r => r.data === 'b'), true);
  });

  it('should handle empty tree', () => {
    const tree = new IntervalTree<string>();
    const results = tree.search(1, 5);
    assert.strictEqual(results.length, 0);
  });
});
