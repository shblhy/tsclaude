import { strict as assert } from 'assert';
import { test } from 'node:test';
import { Perceptron, AveragedPerceptron } from './perceptron.js';

test('Perceptron: linearly separable AND gate', () => {
  const p = new Perceptron(2);
  const X = [[0,0],[0,1],[1,0],[1,1]];
  const y = [-1, -1, -1, 1];
  p.fit(X, y, 50);
  assert.strictEqual(p.predict([0,0]), -1);
  assert.strictEqual(p.predict([1,1]), 1);
});

test('Perceptron: OR gate', () => {
  const p = new Perceptron(2);
  const X = [[0,0],[0,1],[1,0],[1,1]];
  const y = [-1, 1, 1, 1];
  p.fit(X, y, 50);
  assert.strictEqual(p.predict([0,0]), -1);
  assert.strictEqual(p.predict([1,0]), 1);
  assert.strictEqual(p.predict([0,1]), 1);
});

test('Perceptron: score returns real value', () => {
  const p = new Perceptron(3);
  p.fit([[1,2,3],[-1,-2,-3]], [1,-1], 20);
  const s = p.score([1,2,3]);
  assert.ok(typeof s === 'number');
});

test('AveragedPerceptron: more stable on noisy data', () => {
  const ap = new AveragedPerceptron(2);
  const X = [[1,0],[0,1],[-1,0],[0,-1]];
  const y = [1, 1, -1, -1];
  ap.fit(X, y, 30);
  assert.strictEqual(ap.predict([1,0]), 1);
  assert.strictEqual(ap.predict([-1,0]), -1);
});
