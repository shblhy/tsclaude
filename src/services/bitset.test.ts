import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Bitset } from './bitset.js';

describe('Bitset', () => {
  it('initializes with all bits cleared', () => {
    const bs = new Bitset(64);
    assert.equal(bs.get(0), false);
    assert.equal(bs.get(63), false);
  });

  it('sets and gets individual bits', () => {
    const bs = new Bitset(64);
    bs.set(0);
    bs.set(32);
    bs.set(63);
    assert.equal(bs.get(0), true);
    assert.equal(bs.get(32), true);
    assert.equal(bs.get(63), true);
    assert.equal(bs.get(1), false);
  });

  it('clears bits', () => {
    const bs = new Bitset(64);
    bs.set(10);
    bs.clear(10);
    assert.equal(bs.get(10), false);
  });

  it('toggles bits', () => {
    const bs = new Bitset(64);
    bs.toggle(5);
    assert.equal(bs.get(5), true);
    bs.toggle(5);
    assert.equal(bs.get(5), false);
  });

  it('counts set bits', () => {
    const bs = new Bitset(64);
    bs.set(1);
    bs.set(5);
    bs.set(10);
    assert.equal(bs.count(), 3);
  });

  it('performs AND operation', () => {
    const a = new Bitset(8);
    const b = new Bitset(8);
    a.set(1); a.set(2); a.set(3);
    b.set(2); b.set(3); b.set(4);
    const result = a.and(b);
    assert.equal(result.get(1), false);
    assert.equal(result.get(2), true);
    assert.equal(result.get(3), true);
    assert.equal(result.get(4), false);
  });

  it('performs OR operation', () => {
    const a = new Bitset(8);
    const b = new Bitset(8);
    a.set(1); a.set(2);
    b.set(2); b.set(3);
    const result = a.or(b);
    assert.equal(result.get(1), true);
    assert.equal(result.get(2), true);
    assert.equal(result.get(3), true);
  });

  it('performs XOR operation', () => {
    const a = new Bitset(8);
    const b = new Bitset(8);
    a.set(1); a.set(2);
    b.set(2); b.set(3);
    const result = a.xor(b);
    assert.equal(result.get(1), true);
    assert.equal(result.get(2), false);
    assert.equal(result.get(3), true);
  });
});
