import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Treap } from './treap.js';

describe('Treap', () => {
  it('inserts and searches values', () => {
    const t = new Treap<number>();
    t.insert(5);
    t.insert(3);
    t.insert(7);
    assert.equal(t.search(5), true);
    assert.equal(t.search(3), true);
    assert.equal(t.search(7), true);
    assert.equal(t.search(1), false);
  });

  it('returns sorted inorder traversal', () => {
    const t = new Treap<number>();
    [5, 3, 7, 1, 4, 6, 8].forEach(v => t.insert(v));
    assert.deepEqual(t.inorder(), [1, 3, 4, 5, 6, 7, 8]);
  });

  it('deletes values correctly', () => {
    const t = new Treap<number>();
    [5, 3, 7].forEach(v => t.insert(v));
    t.delete(3);
    assert.equal(t.search(3), false);
    assert.equal(t.search(5), true);
    assert.equal(t.search(7), true);
  });

  it('handles duplicate inserts gracefully', () => {
    const t = new Treap<number>();
    t.insert(5);
    t.insert(5);
    assert.equal(t.inorder().length, 1);
  });

  it('reports size correctly', () => {
    const t = new Treap<number>();
    assert.equal(t.size(), 0);
    t.insert(1);
    t.insert(2);
    t.insert(3);
    assert.equal(t.size(), 3);
    t.delete(2);
    assert.equal(t.size(), 2);
  });

  it('handles empty tree operations', () => {
    const t = new Treap<number>();
    assert.equal(t.search(1), false);
    t.delete(1); // should not throw
    assert.deepEqual(t.inorder(), []);
  });
});
