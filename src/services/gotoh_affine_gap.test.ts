import { strict as assert } from 'assert';
import { test } from 'node:test';
import { gotohAffineGap } from './gotoh_affine_gap.js';

test('gotohAffineGap: identical sequences', () => {
  const r = gotohAffineGap('ACGT', 'ACGT');
  assert.ok(r.score > 0);
  assert.strictEqual(r.aligned1.replace(/-/g,''), 'ACGT');
  assert.strictEqual(r.aligned2.replace(/-/g,''), 'ACGT');
});

test('gotohAffineGap: alignment lengths match', () => {
  const r = gotohAffineGap('GCATGCU', 'GATTACA');
  assert.strictEqual(r.aligned1.length, r.aligned2.length);
});

test('gotohAffineGap: affine gap prefers long gaps over many short ones', () => {
  // With affine gap (open=-2, extend=-0.5), one gap of 3 = -2-1.5=-3.5
  // vs 3 separate gaps of 1 = 3*(-2-0.5)=-7.5
  const rAffine = gotohAffineGap('AAATTT', 'AATTT', 1, -1, -3, -0.5);
  const rLinear = gotohAffineGap('AAATTT', 'AATTT', 1, -1, -1, -1);
  // affine should have fewer or equal gaps
  const gapsAffine = (rAffine.aligned1.match(/-/g) || []).length + (rAffine.aligned2.match(/-/g) || []).length;
  const gapsLinear = (rLinear.aligned1.match(/-/g) || []).length + (rLinear.aligned2.match(/-/g) || []).length;
  assert.ok(gapsAffine <= gapsLinear);
});

test('gotohAffineGap: empty sequence', () => {
  const r = gotohAffineGap('', 'ACG', 1, -1, -2, -0.5);
  assert.strictEqual(r.aligned1.replace(/-/g,''), '');
  assert.strictEqual(r.aligned2.replace(/-/g,''), 'ACG');
});
