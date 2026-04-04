import { strict as assert } from 'assert';
import { test } from 'node:test';
import { sundaySearch } from './sunday_search.js';

test('sundaySearch: basic search', () => {
  assert.deepStrictEqual(sundaySearch('ABCABC', 'ABC'), [0, 3]);
});

test('sundaySearch: not found', () => {
  assert.deepStrictEqual(sundaySearch('ABCDE', 'XY'), []);
});

test('sundaySearch: pattern at end', () => {
  const pos = sundaySearch('XYZABC', 'ABC');
  assert.deepStrictEqual(pos, [3]);
});

test('sundaySearch: overlapping', () => {
  const pos = sundaySearch('AAAA', 'AA');
  assert.deepStrictEqual(pos, [0, 1, 2]);
});

test('sundaySearch: longer pattern', () => {
  const text = 'AABAACAADAABAABA';
  const pattern = 'AABA';
  const pos = sundaySearch(text, pattern);
  for (const p of pos) assert.strictEqual(text.slice(p, p + pattern.length), pattern);
  assert.ok(pos.length >= 2);
});
