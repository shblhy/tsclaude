import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { IntervalTree } from './interval_tree.ts';

describe('IntervalTree', () => {
  it('starts empty', () => {
    const tree = new IntervalTree();
    assert.equal(tree.size, 0);
  });

  it('adds and queries point overlap', () => {
    const tree = new IntervalTree();
    tree.add({ start: 1, end: 5 });
    tree.add({ start: 3, end: 8 });
    tree.add({ start: 10, end: 15 });
    const results = tree.queryPoint(4);
    assert.equal(results.length, 2);
  });

  it('queryPoint returns empty for no overlap', () => {
    const tree = new IntervalTree();
    tree.add({ start: 10, end: 20 });
    assert.equal(tree.queryPoint(5).length, 0);
  });

  it('queryInterval finds overlapping ranges', () => {
    const tree = new IntervalTree();
    tree.add({ start: 1, end: 5 });
    tree.add({ start: 6, end: 10 });
    tree.add({ start: 3, end: 8 });
    const r = tree.queryInterval(4, 7);
    assert.equal(r.length, 3);
  });

  it('hasOverlap returns correct results', () => {
    const tree = new IntervalTree();
    tree.add({ start: 5, end: 10 });
    assert.equal(tree.hasOverlap(8, 12), true);
    assert.equal(tree.hasOverlap(11, 15), false);
  });

  it('remove deletes interval', () => {
    const tree = new IntervalTree();
    tree.add({ start: 1, end: 3 });
    assert.equal(tree.remove(1, 3), true);
    assert.equal(tree.size, 0);
  });

  it('remove returns false for missing interval', () => {
    const tree = new IntervalTree();
    assert.equal(tree.remove(5, 10), false);
  });

  it('throws for invalid interval', () => {
    const tree = new IntervalTree();
    assert.throws(() => tree.add({ start: 5, end: 3 }));
  });
});
