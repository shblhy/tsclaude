import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ImplicitTreap } from './treap_with_implicit_key.js';

describe('ImplicitTreap', () => {
  it('inserts elements and retrieves in order', () => {
    const t = new ImplicitTreap();
    t.insert(0, 10);
    t.insert(1, 20);
    t.insert(2, 30);
    assert.deepEqual(t.toArray(), [10, 20, 30]);
  });

  it('inserts at position', () => {
    const t = new ImplicitTreap();
    t.insert(0, 1);
    t.insert(1, 3);
    t.insert(1, 2);
    assert.deepEqual(t.toArray(), [1, 2, 3]);
  });

  it('deletes element by position', () => {
    const t = new ImplicitTreap();
    for (let i = 1; i <= 5; i++) t.insert(i - 1, i);
    t.delete(2);
    assert.deepEqual(t.toArray(), [1, 2, 4, 5]);
  });

  it('reverses subarray', () => {
    const t = new ImplicitTreap();
    for (let i = 1; i <= 5; i++) t.insert(i - 1, i);
    t.reverse(1, 3);
    assert.deepEqual(t.toArray(), [1, 4, 3, 2, 5]);
  });

  it('gets element by index', () => {
    const t = new ImplicitTreap();
    for (let i = 1; i <= 5; i++) t.insert(i - 1, i * 10);
    assert.equal(t.get(2), 30);
    assert.equal(t.size, 5);
  });

  it('handles large array operations', () => {
    const t = new ImplicitTreap();
    for (let i = 0; i < 100; i++) t.insert(i, i);
    t.reverse(0, 99);
    assert.equal(t.get(0), 99);
    assert.equal(t.get(99), 0);
  });
});
