import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { murmurhash3_32, murmurhash3_32Hex, murmurEqual, murmurhash3_128 } from './murmur_hash.js';

describe('MurmurHash', () => {
  it('murmurhash3_32 of empty with seed 0 is known value', () => {
    assert.equal(murmurhash3_32(''), 0);
  });

  it('murmurhash3_32 same input same output', () => {
    assert.equal(murmurhash3_32('hello'), murmurhash3_32('hello'));
  });

  it('murmurhash3_32 different seeds give different hashes', () => {
    assert.notEqual(murmurhash3_32('hello', 0), murmurhash3_32('hello', 1));
  });

  it('murmurhash3_32 different inputs give different hashes', () => {
    assert.notEqual(murmurhash3_32('abc'), murmurhash3_32('def'));
  });

  it('murmurhash3_32Hex produces 8-char hex', () => {
    const hex = murmurhash3_32Hex('test');
    assert.equal(hex.length, 8);
    assert.ok(/^[0-9a-f]{8}$/.test(hex));
  });

  it('murmurEqual same strings returns true', () => {
    assert.ok(murmurEqual('abc', 'abc'));
  });

  it('murmurEqual different strings returns false', () => {
    assert.ok(!murmurEqual('hello', 'world'));
  });

  it('murmurhash3_128 returns pair of bigints', () => {
    const [h1, h2] = murmurhash3_128('hello world');
    assert.ok(typeof h1 === 'bigint');
    assert.ok(typeof h2 === 'bigint');
  });

  it('murmurhash3_128 same input same output', () => {
    const [a1, a2] = murmurhash3_128('test');
    const [b1, b2] = murmurhash3_128('test');
    assert.equal(a1, b1);
    assert.equal(a2, b2);
  });
});
