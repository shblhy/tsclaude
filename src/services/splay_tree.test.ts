import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SplayTree } from './splay_tree.js';

describe('SplayTree', () => {
  it('inserts and searches elements', () => {
    const tree = new SplayTree<number>();
    tree.insert(10);
    tree.insert(5);
    tree.insert(15);
    assert.equal(tree.contains(10), true);
    assert.equal(tree.contains(5), true);
    assert.equal(tree.contains(15), true);
    assert.equal(tree.contains(99), false);
  });

  it('returns sorted inorder traversal', () => {
    const tree = new SplayTree<number>();
    [4, 2, 6, 1, 3, 5, 7].forEach(v => tree.insert(v));
    assert.deepEqual(tree.inorder(), [1, 2, 3, 4, 5, 6, 7]);
  });

  it('removes elements correctly', () => {
    const tree = new SplayTree<number>();
    [1, 2, 3, 4, 5].forEach(v => tree.insert(v));
    tree.remove(3);
    assert.equal(tree.contains(3), false);
    assert.deepEqual(tree.inorder(), [1, 2, 4, 5]);
  });

  it('splays last accessed element to root', () => {
    const tree = new SplayTree<number>();
    [1, 2, 3, 4, 5].forEach(v => tree.insert(v));
    tree.contains(3);
    assert.equal(tree.getRootValue(), 3);
  });

  it('handles empty tree', () => {
    const tree = new SplayTree<number>();
    assert.equal(tree.contains(1), false);
    tree.remove(1); // should not throw
    assert.deepEqual(tree.inorder(), []);
  });

  it('tracks size', () => {
    const tree = new SplayTree<number>();
    assert.equal(tree.size(), 0);
    tree.insert(1);
    tree.insert(2);
    assert.equal(tree.size(), 2);
    tree.remove(1);
    assert.equal(tree.size(), 1);
  });
});
