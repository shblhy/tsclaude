import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { RabinFingerprint } from './rabin_fingerprint.js';

describe('RabinFingerprint', () => {
  const rf = new RabinFingerprint();

  it('computes hash of string', () => {
    const h = rf.hash('hello');
    assert.ok(typeof h === 'bigint');
    assert.ok(h > 0n);
  });

  it('same string gives same hash', () => {
    assert.equal(rf.hash('test'), rf.hash('test'));
  });

  it('different strings give different hashes', () => {
    assert.notEqual(rf.hash('abc'), rf.hash('def'));
  });

  it('finds pattern occurrences', () => {
    const positions = rf.search('abcabcabc', 'abc');
    assert.deepEqual(positions, [0, 3, 6]);
  });

  it('finds no match when pattern absent', () => {
    const positions = rf.search('hello world', 'xyz');
    assert.deepEqual(positions, []);
  });

  it('substring hash matches full hash', () => {
    const text = 'hello world';
    const { prefixHash, powers } = rf.buildIndex(text);
    const subHash = rf.substringHash(prefixHash, powers, 6, 10);
    assert.equal(subHash, rf.hash('world'));
  });

  it('equal check works', () => {
    assert.ok(rf.equal('abc', 'abc'));
    assert.ok(!rf.equal('abc', 'abcd'));
  });
});
