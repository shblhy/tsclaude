import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { FunctionalAVL } from './avl_tree_functional.js';

describe('FunctionalAVL', () => {
  it('is persistent: original unchanged after set', () => {
    const t1 = new FunctionalAVL<number, string>();
    const t2 = t1.set(1, 'a');
    const t3 = t2.set(2, 'b');
    assert.equal(t1.size, 0);
    assert.equal(t2.size, 1);
    assert.equal(t3.size, 2);
    assert.equal(t1.get(1), undefined);
  });

  it('get retrieves correct values', () => {
    let t = new FunctionalAVL<number, string>();
    t = t.set(3, 'c').set(1, 'a').set(2, 'b');
    assert.equal(t.get(1), 'a');
    assert.equal(t.get(2), 'b');
    assert.equal(t.get(3), 'c');
  });

  it('toArray returns sorted pairs', () => {
    let t = new FunctionalAVL<number, number>();
    for (const k of [5, 2, 8, 1, 4]) t = t.set(k, k * 2);
    const arr = t.toArray();
    assert.deepEqual(arr.map(([k]) => k), [1, 2, 4, 5, 8]);
  });

  it('delete removes element', () => {
    let t = new FunctionalAVL<number, string>();
    t = t.set(1, 'a').set(2, 'b').set(3, 'c');
    const t2 = t.delete(2);
    assert.equal(t2.has(2), false);
    assert.equal(t2.size, 2);
    assert.equal(t.has(2), true); // original unchanged
  });

  it('height stays O(log n)', () => {
    let t = new FunctionalAVL<number, number>();
    for (let i = 1; i <= 31; i++) t = t.set(i, i);
    assert.ok(t.height <= 8);
  });

  it('updates existing key', () => {
    let t = new FunctionalAVL<string, number>();
    t = t.set('a', 1);
    const t2 = t.set('a', 2);
    assert.equal(t2.get('a'), 2);
    assert.equal(t2.size, 1);
    assert.equal(t.get('a'), 1); // original unchanged
  });
});
