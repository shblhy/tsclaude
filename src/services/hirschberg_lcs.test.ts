import { strict as assert } from 'assert';
import { test } from 'node:test';
import { hirschbergLCS } from './hirschberg_lcs.js';

test('hirschbergLCS: basic LCS length', () => {
  // ABCBDAB vs BDCAB has LCS length 4 (e.g. BCAB or BDAB)
  const result = hirschbergLCS('ABCBDAB', 'BDCAB');
  assert.strictEqual(result.length, 4);
});

test('hirschbergLCS: identical strings', () => {
  const s = 'HELLO';
  assert.deepStrictEqual(hirschbergLCS(s, s), [...s]);
});

test('hirschbergLCS: no common subsequence', () => {
  assert.deepStrictEqual(hirschbergLCS('ABC', 'XYZ'), []);
});

test('hirschbergLCS: one empty string', () => {
  assert.deepStrictEqual(hirschbergLCS('', 'ABC'), []);
  assert.deepStrictEqual(hirschbergLCS('ABC', ''), []);
});

test('hirschbergLCS: length matches naive DP', () => {
  const a = 'AGGTAB';
  const b = 'GXTXAYB';
  const result = hirschbergLCS(a, b);
  assert.strictEqual(result.length, 4);
});
