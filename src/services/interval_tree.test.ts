import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { IntervalTree } from './interval_tree.ts';

describe('IntervalTree', () => {
  it('should find intervals that overlap a point', () => {
    const tree = new IntervalTree<string>();
    tree.insert(1, 5, 'A');
    tree.insert(3, 8, 'B');
    tree.insert(9, 12, 'C');
    const results = tree.queryPoint(4);
    assert.equal(results.length, 2);
    assert.ok(results.includes('A'));
    assert.ok(results.includes('B'));
  });

  it('should return empty array for no matches', () => {
    const tree = new IntervalTree<string>();
    tree.insert(1, 3, 'X');
    const results = tree.queryPoint(5);
    assert.deepEqual(results, []);
  });

  it('should find intervals overlapping a range', () => {
    const tree = new IntervalTree<number>();
    tree.insert(0, 5, 1);
    tree.insert(4, 9, 2);
    tree.insert(10, 15, 3);
    const results = tree.queryRange(3, 6);
    assert.equal(results.length, 2);
    assert.ok(results.includes(1));
    assert.ok(results.includes(2));
  });

  it('should include boundary-touching intervals', () => {
    const tree = new IntervalTree<string>();
    tree.insert(1, 5, 'start');
    tree.insert(5, 9, 'end');
    const results = tree.queryPoint(5);
    assert.equal(results.length, 2);
  });

  it('should report size correctly', () => {
    const tree = new IntervalTree<string>();
    assert.equal(tree.size(), 0);
    tree.insert(1, 2, 'a');
    tree.insert(3, 4, 'b');
    assert.equal(tree.size(), 2);
  });
});
