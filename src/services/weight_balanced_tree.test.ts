import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { WeightBalancedTree } from './weight_balanced_tree.js';

describe('WeightBalancedTree', () => {
  it('insert and search', () => {
    const t = new WeightBalancedTree<number>();
    t.insert(5);
    t.insert(3);
    t.insert(8);
    assert.equal(t.contains(5), true);
    assert.equal(t.contains(3), true);
    assert.equal(t.contains(9), false);
  });

  it('delete removes element', () => {
    const t = new WeightBalancedTree<number>();
    t.insert(5);
    t.insert(3);
    t.insert(8);
    t.delete(3);
    assert.equal(t.contains(3), false);
    assert.equal(t.contains(5), true);
  });

  it('size tracks element count', () => {
    const t = new WeightBalancedTree<number>();
    t.insert(1);
    t.insert(2);
    t.insert(3);
    assert.equal(t.size(), 3);
    t.delete(2);
    assert.equal(t.size(), 2);
  });

  it('inorder returns sorted elements', () => {
    const t = new WeightBalancedTree<number>();
    [5, 2, 8, 1, 4, 7, 9].forEach(x => t.insert(x));
    assert.deepEqual(t.inorder(), [1, 2, 4, 5, 7, 8, 9]);
  });

  it('rank returns 0-based position', () => {
    const t = new WeightBalancedTree<number>();
    [5, 2, 8, 1, 4].forEach(x => t.insert(x));
    assert.equal(t.rank(1), 0);
    assert.equal(t.rank(2), 1);
    assert.equal(t.rank(4), 2);
    assert.equal(t.rank(5), 3);
    assert.equal(t.rank(8), 4);
  });

  it('select returns element at rank', () => {
    const t = new WeightBalancedTree<number>();
    [5, 2, 8, 1, 4].forEach(x => t.insert(x));
    assert.equal(t.select(0), 1);
    assert.equal(t.select(2), 4);
    assert.equal(t.select(4), 8);
  });
});
