import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { FunctionalRedBlackTree } from './red_black_tree_functional.js';

describe('FunctionalRedBlackTree', () => {
  it('is persistent: original unchanged after set', () => {
    const t1 = new FunctionalRedBlackTree<number, string>();
    const t2 = t1.set(1, 'a');
    assert.equal(t1.size, 0);
    assert.equal(t2.size, 1);
    assert.equal(t1.get(1), undefined);
  });

  it('get retrieves correct values', () => {
    let t = new FunctionalRedBlackTree<number, string>();
    t = t.set(3, 'c').set(1, 'a').set(2, 'b');
    assert.equal(t.get(1), 'a');
    assert.equal(t.get(2), 'b');
    assert.equal(t.get(3), 'c');
  });

  it('toArray returns sorted pairs', () => {
    let t = new FunctionalRedBlackTree<number, number>();
    for (const k of [5, 2, 8, 1, 4]) t = t.set(k, k);
    assert.deepEqual(t.toArray().map(([k]) => k), [1, 2, 4, 5, 8]);
  });

  it('satisfies RB-tree invariants', () => {
    let t = new FunctionalRedBlackTree<number, number>();
    for (let i = 1; i <= 20; i++) t = t.set(i, i);
    assert.ok(t.verify());
  });

  it('updates existing key', () => {
    let t = new FunctionalRedBlackTree<string, number>();
    t = t.set('a', 1);
    const t2 = t.set('a', 2);
    assert.equal(t2.get('a'), 2);
    assert.equal(t2.size, 1);
    assert.equal(t.get('a'), 1);
  });

  it('handles many insertions while maintaining invariants', () => {
    let t = new FunctionalRedBlackTree<number, number>();
    for (let i = 0; i < 50; i++) t = t.set(i, i);
    assert.equal(t.size, 50);
    assert.ok(t.verify());
    for (let i = 0; i < 50; i++) assert.equal(t.get(i), i);
  });
});
