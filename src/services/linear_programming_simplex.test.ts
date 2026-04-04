import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { simplexMaximize } from './linear_programming_simplex.js';

describe('LinearProgrammingSimplex', () => {
  it('maximizes simple 2-variable LP', () => {
    // max 3x + 2y s.t. x + y <= 4, x <= 3, y <= 3, x,y >= 0
    // Optimal: x=3, y=1, obj=11
    const result = simplexMaximize(
      [3, 2],
      [[1, 1], [1, 0], [0, 1]],
      [4, 3, 3]
    );
    assert.ok(Math.abs(result.value - 11) < 1e-6);
  });

  it('maximizes single variable', () => {
    // max 5x s.t. x <= 10
    const result = simplexMaximize([5], [[1]], [10]);
    assert.ok(Math.abs(result.value - 50) < 1e-6);
  });

  it('maximizes with two constraints binding', () => {
    // max x + y s.t. 2x + y <= 14, x + 2y <= 14, x,y >= 0
    // Optimal at x=y=14/3, obj=28/3
    const result = simplexMaximize(
      [1, 1],
      [[2, 1], [1, 2]],
      [14, 14]
    );
    assert.ok(Math.abs(result.value - 28/3) < 1e-6);
  });

  it('returns feasible solution variables', () => {
    const result = simplexMaximize([3, 2], [[1, 1], [1, 0], [0, 1]], [4, 3, 3]);
    assert.ok(result.x.length === 2);
    assert.ok(result.x.every(v => v >= -1e-9));
  });

  it('maximizes zero objective', () => {
    const result = simplexMaximize([0, 0], [[1, 0], [0, 1]], [5, 5]);
    assert.ok(Math.abs(result.value) < 1e-6);
  });
});
