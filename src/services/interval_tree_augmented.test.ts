import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AugmentedIntervalTree } from './interval_tree_augmented.js';

describe('AugmentedIntervalTree', () => {
  it('finds all intervals overlapping a point', () => {
    const tree = new AugmentedIntervalTree<string>();
    tree.insert(1, 5, 'A');
    tree.insert(3, 8, 'B');
    tree.insert(6, 10, 'C');
    tree.insert(12, 15, 'D');
    const found = tree.stabQuery(4).sort();
    assert.deepEqual(found, ['A', 'B']);
  });

  it('finds all intervals overlapping a range', () => {
    const tree = new AugmentedIntervalTree<number>();
    tree.insert(1, 3, 1);
    tree.insert(5, 7, 2);
    tree.insert(2, 6, 3);
    tree.insert(8, 10, 4);
    const found = tree.overlapQuery(4, 6).sort((a,b) => a-b);
    assert.deepEqual(found, [2, 3]);
  });

  it('returns empty when no overlaps', () => {
    const tree = new AugmentedIntervalTree<string>();
    tree.insert(1, 3, 'X');
    tree.insert(7, 9, 'Y');
    assert.deepEqual(tree.stabQuery(5), []);
  });

  it('handles single interval', () => {
    const tree = new AugmentedIntervalTree<number>();
    tree.insert(2, 5, 42);
    assert.deepEqual(tree.stabQuery(3), [42]);
    assert.deepEqual(tree.stabQuery(6), []);
  });
});
