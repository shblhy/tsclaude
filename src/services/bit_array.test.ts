import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BitArray } from './bit_array.ts';

describe('BitArray', () => {
  it('starts with all zeros', () => {
    const ba = new BitArray(10);
    for (let i = 0; i < 10; i++) assert.equal(ba.get(i), false);
  });

  it('sets and gets bits', () => {
    const ba = new BitArray(10);
    ba.set(3, true);
    assert.equal(ba.get(3), true);
    ba.set(3, false);
    assert.equal(ba.get(3), false);
  });

  it('toggle flips bits', () => {
    const ba = new BitArray(8);
    ba.toggle(5);
    assert.equal(ba.get(5), true);
    ba.toggle(5);
    assert.equal(ba.get(5), false);
  });

  it('popcount counts set bits', () => {
    const ba = new BitArray(16);
    ba.set(0); ba.set(3); ba.set(15);
    assert.equal(ba.popcount(), 3);
  });

  it('and operation', () => {
    const a = new BitArray(8);
    const b = new BitArray(8);
    a.set(1); a.set(2);
    b.set(2); b.set(3);
    const c = a.and(b);
    assert.equal(c.get(2), true);
    assert.equal(c.get(1), false);
  });

  it('or operation', () => {
    const a = new BitArray(8);
    const b = new BitArray(8);
    a.set(1);
    b.set(2);
    const c = a.or(b);
    assert.equal(c.get(1), true);
    assert.equal(c.get(2), true);
  });

  it('clear resets all bits', () => {
    const ba = new BitArray(8);
    ba.set(0); ba.set(7);
    ba.clear();
    assert.equal(ba.popcount(), 0);
  });

  it('throws for out of bounds', () => {
    const ba = new BitArray(4);
    assert.throws(() => ba.get(4));
    assert.throws(() => ba.set(-1));
  });
});
