import { strict as assert } from 'assert';
import { test } from 'node:test';
import { needlemanWunsch, NWResult } from './needleman_wunsch.js';

test('needlemanWunsch: identical sequences', () => {
  const r: NWResult = needlemanWunsch('GATTACA', 'GATTACA');
  assert.strictEqual(r.score, 7); // match=1, gap=-1
  assert.ok(!r.aligned1.includes('-'));
  assert.ok(!r.aligned2.includes('-'));
});

test('needlemanWunsch: one insertion', () => {
  // 'AGCT' vs 'AGT' - one gap
  const r = needlemanWunsch('AGCT', 'AGT', 1, -1, -1);
  assert.ok(r.score > 0);
  assert.strictEqual(r.aligned1.length, r.aligned2.length);
});

test('needlemanWunsch: alignment length equals max(m,n) plus gaps', () => {
  const r = needlemanWunsch('GCATGCU', 'GATTACA');
  assert.strictEqual(r.aligned1.length, r.aligned2.length);
  assert.ok(r.aligned1.length >= 7);
});

test('needlemanWunsch: empty vs string', () => {
  const r = needlemanWunsch('', 'ABC', 1, -1, -1);
  assert.strictEqual(r.aligned1, '---');
  assert.strictEqual(r.aligned2, 'ABC');
});

test('needlemanWunsch: score is consistent', () => {
  const r = needlemanWunsch('ACGT', 'ACGT', 2, -1, -2);
  assert.strictEqual(r.score, 8); // 4 matches * 2
});
