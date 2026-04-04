import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { newtonRaphson, newtonRaphsonSqrt, newtonRaphsonMultipleRoots } from './newton_raphson.js';

describe('newtonRaphson', () => {
  it('finds root of x^2 - 2 (sqrt(2))', () => {
    const f = (x: number) => x * x - 2;
    const df = (x: number) => 2 * x;
    const root = newtonRaphson(f, df, 1.0);
    assert.ok(root !== null);
    assert.ok(Math.abs(root! - Math.SQRT2) < 1e-9);
  });

  it('finds root of x^3 - x - 2', () => {
    const f = (x: number) => x * x * x - x - 2;
    const df = (x: number) => 3 * x * x - 1;
    const root = newtonRaphson(f, df, 1.5);
    assert.ok(root !== null);
    assert.ok(Math.abs(f(root!)) < 1e-9);
  });

  it('finds root of cos(x) = 0 near pi/2', () => {
    const f = (x: number) => Math.cos(x);
    const df = (x: number) => -Math.sin(x);
    const root = newtonRaphson(f, df, 1.0);
    assert.ok(root !== null);
    assert.ok(Math.abs(root! - Math.PI / 2) < 1e-9);
  });

  it('returns null when derivative is zero', () => {
    const f = (x: number) => x * x - 1;
    const df = (_x: number) => 0;
    const root = newtonRaphson(f, df, 0.5);
    assert.equal(root, null);
  });
});

describe('newtonRaphsonSqrt', () => {
  it('computes square roots accurately', () => {
    assert.ok(Math.abs(newtonRaphsonSqrt(2) - Math.sqrt(2)) < 1e-9);
    assert.ok(Math.abs(newtonRaphsonSqrt(9) - 3) < 1e-9);
    assert.ok(Math.abs(newtonRaphsonSqrt(0.25) - 0.5) < 1e-9);
  });
});

describe('newtonRaphsonMultipleRoots', () => {
  it('finds multiple roots with different starting points', () => {
    const f = (x: number) => x * x - 1;
    const df = (x: number) => 2 * x;
    const roots = newtonRaphsonMultipleRoots(f, df, [-2, 2]);
    assert.equal(roots.length, 2);
    const sorted = roots.sort((a, b) => a - b);
    assert.ok(Math.abs(sorted[0] - (-1)) < 1e-9);
    assert.ok(Math.abs(sorted[1] - 1) < 1e-9);
  });
});
