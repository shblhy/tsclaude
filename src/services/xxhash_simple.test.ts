import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { xxhash32, xxhash32Hex, xxhash64 } from './xxhash_simple.js';

describe('xxHashSimple', () => {
  it('xxhash32 of empty string with seed 0 is 0x02cc5d05', () => {
    assert.equal(xxhash32(''), 0x02cc5d05);
  });

  it('xxhash32 same input same output', () => {
    assert.equal(xxhash32('hello'), xxhash32('hello'));
  });

  it('xxhash32 different inputs differ', () => {
    assert.notEqual(xxhash32('abc'), xxhash32('def'));
  });

  it('xxhash32 different seeds differ', () => {
    assert.notEqual(xxhash32('hello', 0), xxhash32('hello', 1));
  });

  it('xxhash32Hex produces 8-char hex', () => {
    const hex = xxhash32Hex('test');
    assert.equal(hex.length, 8);
    assert.ok(/^[0-9a-f]{8}$/.test(hex));
  });

  it('xxhash32 handles long string (>= 16 bytes)', () => {
    const long = 'this is a longer string for testing purposes';
    assert.equal(xxhash32(long), xxhash32(long));
    assert.ok(xxhash32(long) > 0 || xxhash32(long) === 0);
  });

  it('xxhash64 returns bigint', () => {
    const h = xxhash64('hello world');
    assert.ok(typeof h === 'bigint');
  });

  it('xxhash64 same input same output', () => {
    assert.equal(xxhash64('test'), xxhash64('test'));
  });

  it('xxhash64 different inputs differ', () => {
    assert.notEqual(xxhash64('abc'), xxhash64('xyz'));
  });
});
