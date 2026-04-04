import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { IntervalMergeTree } from './interval_merge_tree.js';

describe('IntervalMergeTree', () => {
  it('adds and queries non-overlapping intervals', () => {
    const tree = new IntervalMergeTree();
    tree.add(1, 3);
    tree.add(5, 7);
    const intervals = tree.getAll();
    assert.equal(intervals.length, 2);
  });

  it('merges overlapping intervals', () => {
    const tree = new IntervalMergeTree();
    tree.add(1, 5);
    tree.add(3, 8);
    const intervals = tree.getAll();
    assert.equal(intervals.length, 1);
    assert.deepEqual(intervals[0], [1, 8]);
  });

  it('merges adjacent intervals', () => {
    const tree = new IntervalMergeTree();
    tree.add(1, 3);
    tree.add(3, 5);
    const intervals = tree.getAll();
    assert.equal(intervals.length, 1);
    assert.deepEqual(intervals[0], [1, 5]);
  });

  it('queries if a point is covered', () => {
    const tree = new IntervalMergeTree();
    tree.add(2, 6);
    assert.equal(tree.covers(3), true);
    assert.equal(tree.covers(7), false);
  });

  it('counts total covered length', () => {
    const tree = new IntervalMergeTree();
    tree.add(1, 4);
    tree.add(6, 9);
    assert.equal(tree.totalLength(), 6);
  });

  it('removes an interval', () => {
    const tree = new IntervalMergeTree();
    tree.add(1, 10);
    tree.remove(4, 6);
    const intervals = tree.getAll();
    assert.equal(intervals.length, 2);
    assert.deepEqual(intervals[0], [1, 4]);
    assert.deepEqual(intervals[1], [6, 10]);
  });
});
