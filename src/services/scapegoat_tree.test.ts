import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ScapegoatTree } from './scapegoat_tree.js';

describe('ScapegoatTree', () => {
  it('insert and search', () => {
    const t = new ScapegoatTree();
    t.insert(5);
    t.insert(3);
    t.insert(8);
    assert.equal(t.contains(5), true);
    assert.equal(t.contains(3), true);
    assert.equal(t.contains(10), false);
  });

  it('delete removes element', () => {
    const t = new ScapegoatTree();
    [5, 3, 8, 1, 4].forEach(x => t.insert(x));
    t.delete(3);
    assert.equal(t.contains(3), false);
    assert.equal(t.contains(1), true);
    assert.equal(t.contains(4), true);
  });

  it('size tracks element count', () => {
    const t = new ScapegoatTree();
    t.insert(1);
    t.insert(2);
    t.insert(3);
    assert.equal(t.size(), 3);
    t.delete(2);
    assert.equal(t.size(), 2);
  });

  it('inorder returns sorted elements', () => {
    const t = new ScapegoatTree();
    [5, 2, 8, 1, 4, 7, 9].forEach(x => t.insert(x));
    assert.deepEqual(t.inorder(), [1, 2, 4, 5, 7, 8, 9]);
  });

  it('handles many inserts with rebalancing', () => {
    const t = new ScapegoatTree(0.6);
    for (let i = 1; i <= 20; i++) t.insert(i);
    assert.equal(t.size(), 20);
    assert.equal(t.contains(10), true);
    assert.equal(t.contains(20), true);
    assert.deepEqual(t.inorder().slice(0, 5), [1, 2, 3, 4, 5]);
  });
});
