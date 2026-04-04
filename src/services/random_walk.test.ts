import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  randomWalk1D,
  randomWalk2D,
  randomWalkExpectedReturn,
  selfAvoidingWalk,
} from './random_walk.js';

describe('randomWalk1D', () => {
  it('starts at position 0', () => {
    const path = randomWalk1D(10);
    assert.equal(path[0], 0);
  });

  it('has correct length', () => {
    const path = randomWalk1D(100);
    assert.equal(path.length, 101); // 100 steps + initial position
  });

  it('each step is ±1', () => {
    const path = randomWalk1D(50);
    for (let i = 1; i < path.length; i++) {
      assert.ok(Math.abs(path[i] - path[i - 1]) === 1);
    }
  });
});

describe('randomWalk2D', () => {
  it('starts at origin', () => {
    const path = randomWalk2D(10);
    assert.deepEqual(path[0], [0, 0]);
  });

  it('each step moves exactly 1 unit', () => {
    const path = randomWalk2D(20);
    for (let i = 1; i < path.length; i++) {
      const dx = Math.abs(path[i][0] - path[i - 1][0]);
      const dy = Math.abs(path[i][1] - path[i - 1][1]);
      assert.equal(dx + dy, 1); // Manhattan distance 1
    }
  });
});

describe('randomWalkExpectedReturn', () => {
  it('estimates probability of returning to origin', () => {
    // 1D random walk is recurrent, probability should approach 1
    const prob = randomWalkExpectedReturn(1000, 200);
    assert.ok(prob > 0.5); // Should be reasonably high
  });
});

describe('selfAvoidingWalk', () => {
  it('produces a path with no repeated positions', () => {
    const path = selfAvoidingWalk(20);
    const seen = new Set(path.map(([x, y]) => `${x},${y}`));
    assert.equal(seen.size, path.length);
  });

  it('starts at origin', () => {
    const path = selfAvoidingWalk(10);
    assert.deepEqual(path[0], [0, 0]);
  });
});
