import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { fnv1a32, fnv1_32, fnv1a64, fnv1a32Hex, fnvEqual } from './fnv_hash.js';

describe('FNVHash', () => {
  it('fnv1a32 of empty string is offset basis', () => {
    assert.equal(fnv1a32(''), 2166136261);
  });

  it('fnv1a32 known value for "hello"', () => {
    // FNV-1a 32-bit: "hello" = 0x4f9f2cab
    assert.equal(fnv1a32('hello'), 0x4f9f2cab);
  });

  it('fnv1a32 same string gives same hash', () => {
    assert.equal(fnv1a32('test'), fnv1a32('test'));
  });

  it('fnv1a32 different strings give different hashes', () => {
    assert.notEqual(fnv1a32('abc'), fnv1a32('def'));
  });

  it('fnv1_32 differs from fnv1a_32 for non-trivial input', () => {
    // FNV-1 and FNV-1a differ in operation order
    const s = 'hello world';
    assert.notEqual(fnv1a32(s), fnv1_32(s));
  });

  it('fnv1a64 returns bigint', () => {
    const h = fnv1a64('hello');
    assert.ok(typeof h === 'bigint');
    assert.ok(h > 0n);
  });

  it('fnv1a32Hex produces 8-char hex', () => {
    const hex = fnv1a32Hex('test');
    assert.equal(hex.length, 8);
    assert.ok(/^[0-9a-f]{8}$/.test(hex));
  });

  it('fnvEqual same string returns true', () => {
    assert.ok(fnvEqual('abc', 'abc'));
  });

  it('fnvEqual different strings returns false', () => {
    assert.ok(!fnvEqual('abc', 'xyz'));
  });
});
