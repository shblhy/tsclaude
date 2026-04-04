import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { VanEmdeBoasTree } from './van_emde_boas_tree.js';

describe('VanEmdeBoasTree', () => {
  it('inserts and contains elements', () => {
    const tree = new VanEmdeBoasTree(16);
    tree.insert(3);
    tree.insert(7);
    tree.insert(12);
    assert.equal(tree.contains(3), true);
    assert.equal(tree.contains(7), true);
    assert.equal(tree.contains(12), true);
    assert.equal(tree.contains(5), false);
  });

  it('returns min and max', () => {
    const tree = new VanEmdeBoasTree(16);
    tree.insert(5);
    tree.insert(2);
    tree.insert(10);
    assert.equal(tree.min(), 2);
    assert.equal(tree.max(), 10);
  });

  it('returns null for min/max on empty tree', () => {
    const tree = new VanEmdeBoasTree(16);
    assert.equal(tree.min(), null);
    assert.equal(tree.max(), null);
  });

  it('delete removes element', () => {
    const tree = new VanEmdeBoasTree(16);
    tree.insert(5);
    tree.insert(10);
    tree.delete(5);
    assert.equal(tree.contains(5), false);
    assert.equal(tree.contains(10), true);
  });

  it('successor finds next element', () => {
    const tree = new VanEmdeBoasTree(16);
    tree.insert(2);
    tree.insert(5);
    tree.insert(9);
    assert.equal(tree.successor(2), 5);
    assert.equal(tree.successor(5), 9);
    assert.equal(tree.successor(9), null);
  });

  it('predecessor finds previous element', () => {
    const tree = new VanEmdeBoasTree(16);
    tree.insert(2);
    tree.insert(5);
    tree.insert(9);
    assert.equal(tree.predecessor(9), 5);
    assert.equal(tree.predecessor(5), 2);
    assert.equal(tree.predecessor(2), null);
  });
});
