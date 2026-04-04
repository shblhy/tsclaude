import { strict as assert } from 'assert';
import { test } from 'node:test';
import { PackedBitset } from './packed_bitset.ts';

test('set and get', () => {
  const bs = new PackedBitset(64);
  bs.set(5); bs.set(63);
  assert.equal(bs.get(5), true);
  assert.equal(bs.get(63), true);
  assert.equal(bs.get(4), false);
});

test('or operation', () => {
  const a = new PackedBitset(32);
  a.set(1); a.set(2);
  const b = new PackedBitset(32);
  b.set(3); b.set(2);
  const c = a.or(b);
  assert.equal(c.get(1), true);
  assert.equal(c.get(2), true);
  assert.equal(c.get(3), true);
});

test('popcount', () => {
  const bs = new PackedBitset(16);
  bs.set(0); bs.set(7); bs.set(15);
  assert.equal(bs.popcount(), 3);
});

test('shift left', () => {
  const bs = new PackedBitset(16);
  bs.set(0);
  const shifted = bs.shiftLeft(3);
  assert.equal(shifted.get(3), true);
  assert.equal(shifted.get(0), false);
});
