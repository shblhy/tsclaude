import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { editDistanceMatrix } from './edit_distance_matrix.js';

test('editDistanceMatrix: same strings', () => {
  const result = editDistanceMatrix('abc', 'abc');
  assert.strictEqual(result.distance, 0);
});

test('editDistanceMatrix: empty source', () => {
  const result = editDistanceMatrix('', 'abc');
  assert.strictEqual(result.distance, 3);
});

test('editDistanceMatrix: empty target', () => {
  const result = editDistanceMatrix('abc', '');
  assert.strictEqual(result.distance, 3);
});

test('editDistanceMatrix: single substitution', () => {
  const result = editDistanceMatrix('cat', 'bat');
  assert.strictEqual(result.distance, 1);
});

test('editDistanceMatrix: classic kitten/sitting', () => {
  const result = editDistanceMatrix('kitten', 'sitting');
  assert.strictEqual(result.distance, 3);
});

test('editDistanceMatrix: operations include insertion', () => {
  const result = editDistanceMatrix('ab', 'abc');
  assert.strictEqual(result.distance, 1);
  assert.ok(result.operations.some(op => op.type === 'insert'));
});

test('editDistanceMatrix: operations include deletion', () => {
  const result = editDistanceMatrix('abc', 'ab');
  assert.strictEqual(result.distance, 1);
  assert.ok(result.operations.some(op => op.type === 'delete'));
});

test('editDistanceMatrix: matrix dimensions', () => {
  const result = editDistanceMatrix('ab', 'cd');
  assert.strictEqual(result.matrix.length, 3); // rows = len(s)+1
  assert.strictEqual(result.matrix[0].length, 3); // cols = len(t)+1
});
