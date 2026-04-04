import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { lcsSpaceOptimized, lcsLength } from './lcs_space_optimized.js';

test('lcsLength: empty strings', () => {
  assert.strictEqual(lcsLength('', 'abc'), 0);
  assert.strictEqual(lcsLength('abc', ''), 0);
});

test('lcsLength: identical strings', () => {
  assert.strictEqual(lcsLength('abcde', 'abcde'), 5);
});

test('lcsLength: no common subsequence', () => {
  assert.strictEqual(lcsLength('abc', 'xyz'), 0);
});

test('lcsLength: classic example', () => {
  assert.strictEqual(lcsLength('ABCBDAB', 'BDCABA'), 4);
});

test('lcsLength: single char match', () => {
  assert.strictEqual(lcsLength('a', 'a'), 1);
});

test('lcsSpaceOptimized: returns correct LCS string', () => {
  const result = lcsSpaceOptimized('AGGTAB', 'GXTXAYB');
  assert.strictEqual(result.length, 4);
  assert.strictEqual(result, 'GTAB');
});

test('lcsSpaceOptimized: empty input', () => {
  assert.strictEqual(lcsSpaceOptimized('', 'abc'), '');
  assert.strictEqual(lcsSpaceOptimized('abc', ''), '');
});

test('lcsSpaceOptimized: single char', () => {
  assert.strictEqual(lcsSpaceOptimized('a', 'a'), 'a');
  assert.strictEqual(lcsSpaceOptimized('a', 'b'), '');
});
