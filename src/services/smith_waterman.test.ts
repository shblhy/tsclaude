import { strict as assert } from 'assert';
import { test } from 'node:test';
import { smithWaterman, SWResult } from './smith_waterman.js';

test('smithWaterman: exact local match', () => {
  const r: SWResult = smithWaterman('TGATTACAGT', 'GATTACA');
  assert.ok(r.score >= 7);
  assert.ok(r.aligned1.includes('GATTACA') || r.aligned2.includes('GATTACA'));
});

test('smithWaterman: disjoint strings score 0', () => {
  const r = smithWaterman('AAAA', 'TTTT');
  assert.strictEqual(r.score, 0);
  assert.strictEqual(r.aligned1, '');
  assert.strictEqual(r.aligned2, '');
});

test('smithWaterman: alignment lengths equal', () => {
  const r = smithWaterman('ACGT', 'CCGG');
  assert.strictEqual(r.aligned1.length, r.aligned2.length);
});

test('smithWaterman: identical strings full alignment', () => {
  const r = smithWaterman('GCGC', 'GCGC', 2, -1, -1);
  assert.strictEqual(r.score, 8);
  assert.strictEqual(r.aligned1, 'GCGC');
  assert.strictEqual(r.aligned2, 'GCGC');
});

test('smithWaterman: local region found inside larger strings', () => {
  const r = smithWaterman('AAACGTAAA', 'AAAACGTAAAA', 1, -1, -1);
  assert.ok(r.score >= 6);
  assert.ok(!r.aligned1.startsWith('-') && !r.aligned2.startsWith('-'));
});
