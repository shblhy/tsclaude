import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PolynomialRollingHash, DoubleRollingHash } from './polynomial_rolling_hash.js';

describe('PolynomialRollingHash', () => {
  const prh = new PolynomialRollingHash();

  it('same string gives same hash', () => {
    assert.equal(prh.hash('hello'), prh.hash('hello'));
  });

  it('different strings give different hashes', () => {
    assert.notEqual(prh.hash('abc'), prh.hash('def'));
  });

  it('finds all occurrences', () => {
    assert.deepEqual(prh.findAll('abababab', 'ab'), [0, 2, 4, 6]);
  });

  it('finds no match when absent', () => {
    assert.deepEqual(prh.findAll('hello', 'xyz'), []);
  });

  it('subHash matches full hash for substring', () => {
    const text = 'hello world';
    const { prefix, pows } = prh.buildPrefix(text);
    const sub = prh.subHash(prefix, pows, 6, 10);
    assert.equal(sub, prh.hash('world'));
  });

  it('empty string hash is 0', () => {
    assert.equal(prh.hash(''), 0n);
  });
});

describe('DoubleRollingHash', () => {
  const drh = new DoubleRollingHash();

  it('same string gives same hash pair', () => {
    const [a1, a2] = drh.hash('test');
    const [b1, b2] = drh.hash('test');
    assert.equal(a1, b1);
    assert.equal(a2, b2);
  });

  it('finds all occurrences with double hash', () => {
    const positions = drh.findAll('aaaa', 'aa');
    assert.deepEqual(positions, [0, 1, 2]);
  });
});
