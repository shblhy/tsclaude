import { strict as assert } from 'assert';
import { test } from 'node:test';
import { ForwardBackward } from './forward_backward.js';

test('ForwardBackward: simple 2-state HMM likelihood', () => {
  // 2 states, 2 observations
  const pi = [0.6, 0.4];
  const A = [[0.7, 0.3], [0.4, 0.6]];
  const B = [[0.5, 0.5], [0.4, 0.6]];
  const obs = [0, 1, 0];
  const fb = new ForwardBackward(pi, A, B);
  const logLike = fb.logLikelihood(obs);
  assert.ok(isFinite(logLike));
  assert.ok(logLike < 0);
});

test('ForwardBackward: posterior state probabilities sum to 1', () => {
  const pi = [0.5, 0.5];
  const A = [[0.8, 0.2], [0.3, 0.7]];
  const B = [[0.9, 0.1], [0.2, 0.8]];
  const obs = [0, 0, 1, 1];
  const fb = new ForwardBackward(pi, A, B);
  const gamma = fb.posteriors(obs);
  for (const row of gamma) {
    const sum = row.reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(sum - 1.0) < 1e-9);
  }
});

test('ForwardBackward: single observation', () => {
  const pi = [1.0, 0.0];
  const A = [[1.0, 0.0], [0.0, 1.0]];
  const B = [[0.8, 0.2], [0.3, 0.7]];
  const obs = [0];
  const fb = new ForwardBackward(pi, A, B);
  const gamma = fb.posteriors(obs);
  assert.strictEqual(gamma.length, 1);
  assert.ok(Math.abs(gamma[0][0] - 1.0) < 1e-9);
});

test('ForwardBackward: transition posteriors (xi) shape', () => {
  const pi = [0.5, 0.5];
  const A = [[0.7, 0.3], [0.4, 0.6]];
  const B = [[0.5, 0.5], [0.4, 0.6]];
  const obs = [0, 1, 0, 1];
  const fb = new ForwardBackward(pi, A, B);
  const xi = fb.transitionPosteriors(obs);
  assert.strictEqual(xi.length, obs.length - 1);
  for (const mat of xi) {
    let sum = 0;
    for (const row of mat) for (const v of row) sum += v;
    assert.ok(Math.abs(sum - 1.0) < 1e-9);
  }
});
