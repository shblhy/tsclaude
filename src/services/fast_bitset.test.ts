import { strict as assert } from 'assert';
import { test } from 'node:test';
import { FastBitset } from './fast_bitset.ts';

test('set and get bits', () => {
  const bs = new FastBitset(64);
  bs.set(0); bs.set(63); bs.set(31);
  assert.equal(bs.get(0), true);
  assert.equal(bs.get(31), true);
  assert.equal(bs.get(63), true);
  assert.equal(bs.get(1), false);
});

test('clear bit', () => {
  const bs = new FastBitset(32);
  bs.set(5);
  bs.clear(5);
  assert.equal(bs.get(5), false);
});

test('and operation', () => {
  const a = new FastBitset(32); a.set(1); a.set(2);
  const b = new FastBitset(32); b.set(2); b.set(3);
  const c = a.and(b);
  assert.equal(c.get(1), false);
  assert.equal(c.get(2), true);
  assert.equal(c.get(3), false);
});

test('popcount', () => {
  const bs = new FastBitset(64);
  bs.set(0); bs.set(5); bs.set(32);
  assert.equal(bs.popcount(), 3);
});
