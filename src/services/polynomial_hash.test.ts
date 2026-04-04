import { strict as assert } from 'assert';
import { test } from 'node:test';
import { PolynomialHash } from './polynomial_hash.ts';

test('same substrings have equal hash', () => {
  const ph = new PolynomialHash('abcabc');
  assert.equal(ph.equal(0, 2, 3, 5), true);
});

test('different substrings have different hash', () => {
  const ph = new PolynomialHash('abcdef');
  assert.equal(ph.equal(0, 2, 3, 5), false);
});

test('single char comparison', () => {
  const ph = new PolynomialHash('aab');
  assert.equal(ph.equal(0, 0, 1, 1), true);
  assert.equal(ph.equal(0, 0, 2, 2), false);
});

test('different lengths not equal', () => {
  const ph = new PolynomialHash('abcde');
  assert.equal(ph.equal(0, 1, 0, 2), false);
});
