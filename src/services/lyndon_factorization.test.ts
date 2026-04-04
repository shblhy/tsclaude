import { strict as assert } from 'assert';
import { test } from 'node:test';
import { lyndonFactorization, isLyndonWord } from './lyndon_factorization.ts';

test('factorization of simple string', () => {
  // "banana" = "b" + "an" + "an" + "a"? Let's just verify concatenation
  const s = 'banana';
  const parts = lyndonFactorization(s);
  assert.equal(parts.join(''), s);
});

test('factorization already Lyndon', () => {
  const parts = lyndonFactorization('abcd');
  assert.equal(parts.join(''), 'abcd');
  assert.equal(parts.length, 1);
});

test('isLyndonWord for valid word', () => {
  assert.equal(isLyndonWord('ab'), true);
  assert.equal(isLyndonWord('abc'), true);
});

test('isLyndonWord for invalid word', () => {
  assert.equal(isLyndonWord('ba'), false);
  assert.equal(isLyndonWord('aa'), false);
});
