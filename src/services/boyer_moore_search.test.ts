import { strict as assert } from 'assert';
import { test } from 'node:test';
import { boyerMooreSearch } from './boyer_moore_search.js';

test('boyerMooreSearch: single occurrence', () => {
  assert.deepStrictEqual(boyerMooreSearch('ABCABC', 'ABC'), [0, 3]);
});

test('boyerMooreSearch: pattern not found', () => {
  assert.deepStrictEqual(boyerMooreSearch('ABCDE', 'XYZ'), []);
});

test('boyerMooreSearch: pattern equals text', () => {
  assert.deepStrictEqual(boyerMooreSearch('HELLO', 'HELLO'), [0]);
});

test('boyerMooreSearch: overlapping pattern', () => {
  const positions = boyerMooreSearch('AAAA', 'AA');
  assert.deepStrictEqual(positions, [0, 1, 2]);
});

test('boyerMooreSearch: longer text', () => {
  const text = 'GCATCGCAGAGAGTATACAGTACG';
  const pattern = 'GCAGAGAG';
  const pos = boyerMooreSearch(text, pattern);
  assert.ok(pos.length >= 1);
  for (const p of pos) assert.strictEqual(text.slice(p, p + pattern.length), pattern);
});
