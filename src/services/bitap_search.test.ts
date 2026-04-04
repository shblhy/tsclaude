import { strict as assert } from 'assert';
import { test } from 'node:test';
import { bitapSearch, bitapFuzzySearch } from './bitap_search.js';

test('bitapSearch: exact match positions', () => {
  assert.deepStrictEqual(bitapSearch('ABCABC', 'ABC'), [0, 3]);
});

test('bitapSearch: pattern not found', () => {
  assert.deepStrictEqual(bitapSearch('ABCDE', 'XYZ'), []);
});

test('bitapSearch: single char pattern', () => {
  assert.deepStrictEqual(bitapSearch('AABBA', 'A'), [0, 1, 4]);  // A at positions 0,1,4
});

test('bitapFuzzySearch: k=1 allows one error', () => {
  // 'HELLO' with 1 substitution can match 'HXLLO'
  const pos = bitapFuzzySearch('XXHXLLOXX', 'HELLO', 1);
  assert.ok(pos.length >= 1);
});

test('bitapFuzzySearch: exact match with k=0', () => {
  const pos = bitapFuzzySearch('ABCDEF', 'BCD', 0);
  assert.deepStrictEqual(pos, [1]);
});
